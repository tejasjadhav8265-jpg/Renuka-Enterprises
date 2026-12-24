import * as productService from "../services/productService.js";
import { ProductError } from "../services/productService.js";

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
    res.status(201).json({ product });
  } catch (error) {
    handleProductError(res, error);
  }
}

export async function updateProductHandler(req, res) {
  try {
    const product = await productService.updateProduct(req.params.id, req.body || {});
    res.status(200).json({ product });
  } catch (error) {
    handleProductError(res, error);
  }
}

export async function setPriceHandler(req, res) {
  try {
    const product = await productService.setSellingPrice(req.params.id, req.body?.sellingPrice);
    res.status(200).json({ product });
  } catch (error) {
    handleProductError(res, error);
  }
}

export async function verifyProductHandler(req, res) {
  try {
    const product = await productService.verifyProduct(req.params.id, { note: req.body?.note });
    res.status(200).json({ product });
  } catch (error) {
    handleProductError(res, error);
  }
}

export async function markNeedsUpdateHandler(req, res) {
  try {
    const product = await productService.markNeedsUpdate(req.params.id, { note: req.body?.note });
    res.status(200).json({ product });
  } catch (error) {
    handleProductError(res, error);
  }
}
