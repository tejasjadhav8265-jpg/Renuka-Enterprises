import * as productService from "../services/productService.js";
import { ProductError } from "../services/productService.js";
import { recordAuditLog } from "../services/auditLogService.js";

function handleProductError(res, error) {
  if (error instanceof ProductError) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  console.error(error);
  return res.status(500).json({ error: "Something went wrong. Please try again." });
}

export async function listProductsHandler(req, res) {
  try {
    const { category, brand } = req.query;
    const products = await productService.listProducts({ category, brand, activeOnly: true });
    res.status(200).json({ products });
  } catch (error) {
    handleProductError(res, error);
  }
}

export async function listAllProductsHandler(req, res) {
  try {
    const { category, brand } = req.query;
    const products = await productService.listProducts({ category, brand, activeOnly: false });
    res.status(200).json({ products });
  } catch (error) {
    handleProductError(res, error);
  }
}

export async function getProductHandler(req, res) {
  try {
    const product = await productService.getProductById(req.params.id);
    res.status(200).json({ product });
  } catch (error) {
    handleProductError(res, error);
  }
}

export async function createProductHandler(req, res) {
  try {
    const product = await productService.createProduct(req.body || {});
    await recordAuditLog({
      actor: req.user.sub,
      action: "product.created",
      targetType: "Product",
      targetId: product._id,
      details: { brand: product.brand, modelName: product.modelName },
    });
    res.status(201).json({ product });
  } catch (error) {
    handleProductError(res, error);
  }
}

export async function updateProductHandler(req, res) {
  try {
    const product = await productService.updateProduct(req.params.id, req.body || {});
    await recordAuditLog({
      actor: req.user.sub,
      action: "product.updated",
      targetType: "Product",
      targetId: product._id,
      details: { changes: req.body || {} },
    });
    res.status(200).json({ product });
  } catch (error) {
    handleProductError(res, error);
  }
}

export async function setPriceHandler(req, res) {
  try {
    const before = await productService.getProductById(req.params.id);
    const previousPrice = before.sellingPrice;
    const product = await productService.setSellingPrice(req.params.id, req.body?.sellingPrice);
    await recordAuditLog({
      actor: req.user.sub,
      action: "product.price_updated",
      targetType: "Product",
      targetId: product._id,
      details: { from: previousPrice, to: product.sellingPrice },
    });
    res.status(200).json({ product });
  } catch (error) {
    handleProductError(res, error);
  }
}

export async function verifyProductHandler(req, res) {
  try {
    const product = await productService.verifyProduct(req.params.id, { note: req.body?.note });
    await recordAuditLog({
      actor: req.user.sub,
      action: "product.verified",
      targetType: "Product",
      targetId: product._id,
      details: { note: req.body?.note || null },
    });
    res.status(200).json({ product });
  } catch (error) {
    handleProductError(res, error);
  }
}

export async function markNeedsUpdateHandler(req, res) {
  try {
    const product = await productService.markNeedsUpdate(req.params.id, { note: req.body?.note });
    await recordAuditLog({
      actor: req.user.sub,
      action: "product.marked_needs_update",
      targetType: "Product",
      targetId: product._id,
      details: { note: req.body?.note || null },
    });
    res.status(200).json({ product });
  } catch (error) {
    handleProductError(res, error);
  }
}
