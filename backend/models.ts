import mongoose, { Schema } from 'mongoose';

const SpecItemSchema = new Schema({
  label: { type: String, required: true },
  value: { type: String, required: true }
}, { _id: false });

const SpecSectionSchema = new Schema({
  title: { type: String, required: true },
  items: [SpecItemSchema]
}, { _id: false });

const ColorSchema = new Schema({
  name: { type: String, required: true },
  hex: { type: String, required: true },
  image: { type: String }
}, { _id: false });

const ProductSchema = new Schema({
  id: { type: String, required: true, unique: true },
  title: { type: String, required: true },
  brand: { type: String, default: 'XAPIC Kids Tiruppur' },
  category: { type: String, enum: ['boys', 'girls'], required: true },
  subcategory: { type: String },
  genderLabel: { type: String, required: true },
  price: { type: Number, required: true },
  originalPrice: { type: Number, required: true },
  costPrice: { type: Number, default: 0 },
  sizes: [{ type: String }],
  tag: { type: String, default: 'Pure Cotton' },
  rating: { type: Number, default: 4.8 },
  reviewsCount: { type: Number, default: 0 },
  image: { type: String, required: true },
  images: [{ type: String }],
  description: { type: String, required: true },
  longDescription: { type: String },
  highlights: [{ type: String }],
  specs: [SpecSectionSchema],
  colors: [ColorSchema],
  fabric: { type: String },
  gsm: { type: Number },
  sku: { type: String },
  inStock: { type: Boolean, default: true },
  stockCount: { type: Number, default: 120 },
  stockTotal: { type: Number, default: 120 },
  sizeStock: { type: Schema.Types.Mixed, default: {} },
  status: { type: String, default: 'active' },
  unitsSold: { type: Number, default: 0 },
  batchNumber: { type: String },
  salesPackage: { type: String },
  packOf: { type: String },
  idealFor: { type: String },
  fit: { type: String },
  neck: { type: String },
  sleeve: { type: String },
  pattern: { type: String },
  closure: { type: String },
  fabricComposition: { type: String },
  fabricWeight: { type: String },
  preWashCondition: { type: String },
  fabricCare: { type: String },
  countryOfOrigin: { type: String },
  manufacturer: { type: String },
  packer: { type: String },
  netQuantity: { type: String },
  customerCare: { type: String },
}, { timestamps: true, strict: false });

const OrderItemSchema = new Schema({
  id: String,
  title: String,
  price: Number,
  image: String,
  size: String,
  qty: Number,
  color: String
}, { _id: false });

const ShippingAddressSchema = new Schema({
  fullName: String,
  phone: String,
  address: String,
  city: String,
  state: String,
  pincode: String
}, { _id: false });

const OrderSchema = new Schema({
  orderId: { type: String, required: true, unique: true },
  customerName: { type: String },
  phone: { type: String },
  items: [OrderItemSchema],
  shippingAddress: ShippingAddressSchema,
  paymentMethod: { type: String, enum: ['upi', 'card', 'cod'], default: 'cod' },
  subtotal: { type: Number, required: true },
  discount: { type: Number, default: 0 },
  shippingFee: { type: Number, default: 0 },
  total: { type: Number, required: true },
  orderDate: { type: String },
  status: { type: String, enum: ['pending', 'in_transit', 'delivered', 'returned'], default: 'pending' },
  carrier: { type: String, default: 'BlueDart Express Air' },
  dispatchHub: { type: String, default: 'Kangeyam Road Hub, Tiruppur' },
  trackingNumber: { type: String }
}, { timestamps: true });

const ReviewSchema = new Schema({
  id: { type: String, required: true, unique: true },
  productId: { type: String, required: true, index: true },
  author: { type: String, required: true },
  location: { type: String, default: 'India' },
  rating: { type: Number, required: true, min: 1, max: 5 },
  date: { type: String, required: true },
  title: { type: String, required: true },
  comment: { type: String, required: true },
  verifiedBuyer: { type: Boolean, default: true },
  helpfulCount: { type: Number, default: 0 },
  unhelpfulCount: { type: Number, default: 0 },
  sizeBought: { type: String },
  fitFeedback: { type: String, default: 'True to size' }
}, { timestamps: true });

const SubscriberSchema = new Schema({
  phoneNumber: { type: String, required: true, unique: true },
  name: { type: String },
  isClubMember: { type: Boolean, default: true },
  couponGranted: { type: String, default: 'DWL40' },
  joinedAt: { type: Date, default: Date.now }
}, { timestamps: true });

const UserSchema = new Schema({
  username: { type: String, required: true, unique: true, lowercase: true, trim: true },
  password: { type: String, required: true },
  name: { type: String, default: '' },
  role: { type: String, enum: ['admin', 'user'], default: 'user' },
  email: { type: String, lowercase: true, trim: true },
  phoneNumber: { type: String }
}, { timestamps: true });

export const ProductModel: mongoose.Model<any> =
  mongoose.models.Product || mongoose.model('Product', ProductSchema);
export const OrderModel: mongoose.Model<any> =
  mongoose.models.Order || mongoose.model('Order', OrderSchema);
export const ReviewModel: mongoose.Model<any> =
  mongoose.models.Review || mongoose.model('Review', ReviewSchema);
export const SubscriberModel: mongoose.Model<any> =
  mongoose.models.Subscriber || mongoose.model('Subscriber', SubscriberSchema);
export const UserModel: mongoose.Model<any> =
  mongoose.models.User || mongoose.model('User', UserSchema);
