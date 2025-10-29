import express from "express";
import { createUser, createUserSharded, getUserByUsername, getUserByUsernameSharded } from "../../services/users.service";

const usersRouter = express.Router();

// Replication demo: write->master, read->replica
usersRouter.post("/", async (req, res, next) => {
    try {
        const { username } = req.body;
        if(!username) return res.status(400).json({
            error: "username required"
        });

        await createUser(username);
        res.status(201).json({
            ok: true
        });
    } catch (error) {
        next(error);
    }
});

usersRouter.get("/:username", async (req, res, next) => {
    try {
      const user = await getUserByUsername(req.params.username);
      if (!user) return res.status(404).json({ error: "not found" });
      res.json(user);
    } catch (err) {
      next(err);
    }
  });
  
  // Sharding demo: route by username first letter
  usersRouter.post("/sharded", async (req, res, next) => {
    try {
      const { username } = req.body;
      if (!username) return res.status(400).json({ error: "username required" });
      await createUserSharded(username);
      res.status(201).json({ ok: true });
    } catch (err) {
      next(err);
    }
  });
  
  usersRouter.get("/sharded/:username", async (req, res, next) => {
    try {
      const user = await getUserByUsernameSharded(req.params.username);
      if (!user) return res.status(404).json({ error: "not found" });
      res.json(user);
    } catch (err) {
      next(err);
    }
  });

  export default usersRouter;