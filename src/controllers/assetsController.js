// assetsController.js
import { Asset } from '../models/assets.model.js';
import { PriceHistory } from '../models/priceHistory.model.js';

export const listAssets = async (req, res) => {
  const assets = await Asset.find({ status: 'active' });
  res.json({ code: 'ASSETS_LIST', data: assets });
};

export const createAsset = async (req, res) => {
  const asset = new Asset(req.body);
  await asset.save();
  res.json({ code: 'ASSET_CREATED', data: asset });
};

export const updatePrice = async (req, res) => {
  const { assetId, priceMinor } = req.body;
  const price = new PriceHistory({ assetId, priceMinor, source: 'manual', currency: 'USD' });
  await price.save();
  res.json({ code: 'PRICE_UPDATED', data: price });
};

export const getPrices = async (req, res) => {
  const prices = await PriceHistory.find({ assetId: req.params.id }).sort({ fetchedAt: -1 });
  res.json({ code: 'PRICES_LIST', data: prices });
};
