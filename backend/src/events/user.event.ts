import { emitter } from "./eventEmitter";

// receive event when an user register
emitter.on("user.registered", async (user_id) => {
  console.log(`✅ User registered event received for user ID: ${user_id}`);
});
