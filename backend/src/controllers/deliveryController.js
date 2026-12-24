import { estimateDeliveryForAddress, DeliveryError } from "../services/deliveryService.js";
import { MapsError } from "../services/mapsService.js";

export async function estimateDeliveryHandler(req, res) {
  try {
    const estimate = await estimateDeliveryForAddress(req.user.sub, req.body.addressId);
    res.status(200).json({ estimate });
  } catch (error) {
    if (error instanceof DeliveryError || error instanceof MapsError) {
      return res.status(error.statusCode).json({ error: error.message });
    }
    console.error(error);
    res.status(500).json({ error: "Something went wrong. Please try again." });
  }
}
