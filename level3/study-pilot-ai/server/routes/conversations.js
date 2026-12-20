import {Router} from "express";
import {blockInProduction,listConversations,getMessages} from "../controllers/conversations.js";
const router=Router();
router.use(blockInProduction);
router.get("/",listConversations);
router.get("/:id/messages",getMessages);
export default router;
