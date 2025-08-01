// routes/shiprocket.js

import express from 'express';
import { assignCourierToOrder, createShiprocketOrder, generateAwb, getShiprocketOrderByOrderId, trackShiprocketOrder } from '../controllers/shiprocketController.js';

const router = express.Router();

router.post('/create-order', createShiprocketOrder);
router.post('/assign-courier', assignCourierToOrder);
router.get("/order/:orderId", getShiprocketOrderByOrderId);
router.post('/generate-awb', generateAwb);
router.get('/track/:orderId', trackShiprocketOrder);


export default router;
