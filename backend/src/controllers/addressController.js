import * as addressService from "../services/addressService.js";
import { AddressError } from "../services/addressService.js";
import { MapsError } from "../services/mapsService.js";

function handleAddressError(res, error) {
  if (error instanceof AddressError || error instanceof MapsError) {
    return res.status(error.statusCode).json({ error: error.message });
  }
  console.error(error);
  return res.status(500).json({ error: "Something went wrong. Please try again." });
}

export async function listAddressesHandler(req, res) {
  try {
    const addresses = await addressService.listAddresses(req.user.sub);
    res.status(200).json({ addresses });
  } catch (error) {
    handleAddressError(res, error);
  }
}

export async function createAddressHandler(req, res) {
  try {
    const address = await addressService.createAddress(req.user.sub, req.body);
    res.status(201).json({ address });
  } catch (error) {
    handleAddressError(res, error);
  }
}

export async function updateAddressHandler(req, res) {
  try {
    const address = await addressService.updateAddress(req.user.sub, req.params.id, req.body);
    res.status(200).json({ address });
  } catch (error) {
    handleAddressError(res, error);
  }
}

export async function deleteAddressHandler(req, res) {
  try {
    await addressService.deleteAddress(req.user.sub, req.params.id);
    res.status(204).send();
  } catch (error) {
    handleAddressError(res, error);
  }
}

export async function setDefaultAddressHandler(req, res) {
  try {
    const address = await addressService.setDefaultAddress(req.user.sub, req.params.id);
    res.status(200).json({ address });
  } catch (error) {
    handleAddressError(res, error);
  }
}
