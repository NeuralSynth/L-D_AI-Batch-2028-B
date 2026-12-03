import {Router} from "express";
import {listPlans,getPlan,createPlan,updatePlan,deletePlan} from "../controllers/plans.js";
import {generatePlan} from "../controllers/ai.js";
const router=Router();
router.post("/generate",generatePlan);
router.route("/").get(listPlans).post(createPlan);
router.route("/:id").get(getPlan).patch(updatePlan).delete(deletePlan);
export default router;
