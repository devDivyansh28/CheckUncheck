import http from "node:http";
import path from "node:path";
import "dotenv/config"

import express from "express";

import { Server } from "socket.io";

import {
  subscriber,
  publisher,
  createRedisConnection,
  getState,
  setState,
} from "./redis-connection.js";

import { getAccessToken, getoidcservices } from "./auth.js";

const CHECKBOX_SIZE = 100;

async function main() {
  const PORT = process.env.PORT || 8000;

  const app = express();
  app.use(express.json());
  app.use(express.static(path.resolve("./public")));
  const server = http.createServer(app);
  const io = new Server();
  io.attach(server);

  app.get("/health", (req, res) => {
    res.json({ health: "ok" });
  });

  app.get("/", (req, res) => {
    res.sendFile(path.resolve("./public/index.html"));
  });

  app.get("/login", async (req, res) => {
    const services = await getoidcservices();
    const authEndPoint = `${services.authorization_endpoint}?client_id=${process.env.CLIENT_ID}&redirect_uri=${process.env.REDIRECT_URI}`
     res.redirect(authEndPoint);
  });

  app.get("/auth/redirect", async (req, res) => {
    try {
      const code = req.query.code;
      const token = await getAccessToken(code); 
      const {access_token} = token;
      console.log(access_token);
      res.cookie("access_token", access_token, {
        httpOnly: true, 
        secure: process.env.NODE_ENV === "production", 
        sameSite: "lax",
      });
      res.redirect("/"); 
    } catch (error) {
      res.status(500).json({ error: error.message });
    }
  });

  

  app.get("/api/checkboxes", async (req, res) => {
    await fetchDashboard();    // try {
    //   const remoteData = await getState("CHECKBOX_STATE");
    //   if (remoteData) {
    //     return res.json({ checkboxes: remoteData });
    //   }
    //   const initial = new Array(100).fill(false);
    //   await setState("CHECKBOX_STATE", initial);
    //   return res.json({ checkboxes: initial });
    // } catch (error) {
    //   console.error(error);

    //   return res.json({
    //     checkboxes: new Array(CHECKBOX_SIZE).fill(false),
    //   });
    // }
  });

  const fetchDashboard = async ()=>{
    try {
      const remoteData = await getState("CHECKBOX_STATE");
      if (remoteData) {
        return res.json({ checkboxes: remoteData });
      }
      const initial = new Array(100).fill(false);
      await setState("CHECKBOX_STATE", initial);
      return res.json({ checkboxes: initial });
    } catch (error) {
      console.error(error);
      return res.json({
        checkboxes: new Array(CHECKBOX_SIZE).fill(false),
      });
    }
  }

  server.listen(PORT, () => {
    console.log(`Server is up and running on http://localhost:${PORT}`);
  });
}

main();
