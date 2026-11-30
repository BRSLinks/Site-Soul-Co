import http from "node:http";
import { DatabaseSync } from "node:sqlite";
import { readFileSync } from "node:fs";
import worker from "./dist/server/index.js";
const db = new DatabaseSync(":memory:");
db.exec(readFileSync("drizzle/0000_soul.sql", "utf8"));
const DB = {
  prepare(sql) {
    let args = [];
    return {
      bind(...v) {
        args = v;
        return this;
      },
      first() {
        return db.prepare(sql).get(...args);
      },
      all() {
        return { results: db.prepare(sql).all(...args) };
      },
      run() {
        return db.prepare(sql).run(...args);
      },
      batch() {
        return sql.startsWith("SELECT") ? this.all() : this.run();
      },
    };
  },
  batch(stmts) {
    db.exec("BEGIN");
    try {
      const v = stmts.map((x) => x.batch());
      db.exec("COMMIT");
      return v;
    } catch (e) {
      db.exec("ROLLBACK");
      throw e;
    }
  },
};
const media = new Map();
const env = {
  DB,
  BUCKET: {
    put(k, data, meta) {
      media.set(k, { body: data, ...meta });
    },
    get(k) {
      return media.get(k);
    },
  },
};
http
  .createServer(async (req, res) => {
    const host = req.headers.host;
    let chunks = [];
    for await (const c of req) chunks.push(c);
    let u = "http://" + host + req.url;
    const r = await worker.fetch(
      new Request(u, {
        method: req.method,
        headers: req.headers,
        body: chunks.length ? Buffer.concat(chunks) : undefined,
      }),
      env,
    );
    res.writeHead(r.status, Object.fromEntries(r.headers));
    res.end(Buffer.from(await r.arrayBuffer()));
  })
  .listen(
    Number(
      process.argv.includes("--port")
        ? process.argv[process.argv.indexOf("--port") + 1]
        : process.env.PORT || 5173,
    ),
    "0.0.0.0",
  );
