const express = require("express");
const router = express.Router();
const orderController = require("../controllers/orderController");
const { auth } = require("../middlewares/auth");

// Create order
router.post("/create", auth, orderController.createOrder);

// Get user orders
router.get("/", auth, orderController.getUserOrders);

// Get order details
router.get("/:id", auth, orderController.getOrderDetails);

module.exports = router;
