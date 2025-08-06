const express = require("express");
const app = express();

app.use(express.json());
const { authorize } = require('../controllers/auth-controller');
const paymentController = require("../controllers/payment-controller");

app.put("/pay/:id_transaksi", [authorize], paymentController.createPayment);

module.exports = app;