export interface DeliveryCheckResult {
  pincode: string;
  isDeliverable: boolean;
  city: string;
  state: string;
  deliveryDateText: string;
  shippingFee: number;
  carrier: string;
  hub: string;
}

export function checkDeliveryPincode(pincode: string): DeliveryCheckResult {
  const cleanPin = String(pincode || '').trim();
  const isValid = /^\d{6}$/.test(cleanPin);

  if (!isValid) {
    return {
      pincode: cleanPin,
      isDeliverable: false,
      city: 'Unknown',
      state: 'India',
      deliveryDateText: 'Please enter a valid 6-digit postal PIN code',
      shippingFee: 0,
      carrier: 'BlueDart Express',
      hub: 'Tiruppur Central Hub',
    };
  }

  const tomorrow = new Date();
  tomorrow.setDate(tomorrow.getDate() + (cleanPin.startsWith('6') ? 1 : 2));
  const options: Intl.DateTimeFormatOptions = {
    weekday: 'short',
    month: 'short',
    day: 'numeric',
  };
  const formattedDate = tomorrow.toLocaleDateString('en-IN', options);

  let city = 'Metro Region';
  let state = 'Tamil Nadu';
  if (cleanPin.startsWith('641')) {
    city = 'Tiruppur / Coimbatore';
    state = 'Tamil Nadu';
  } else if (cleanPin.startsWith('600')) {
    city = 'Chennai';
    state = 'Tamil Nadu';
  } else if (cleanPin.startsWith('560')) {
    city = 'Bengaluru';
    state = 'Karnataka';
  } else if (cleanPin.startsWith('400')) {
    city = 'Mumbai';
    state = 'Maharashtra';
  } else if (cleanPin.startsWith('110')) {
    city = 'New Delhi';
    state = 'Delhi NCR';
  } else if (cleanPin.startsWith('500')) {
    city = 'Hyderabad';
    state = 'Telangana';
  } else {
    city = 'Tier 1/2 Hub';
    state = 'India';
  }

  return {
    pincode: cleanPin,
    isDeliverable: true,
    city,
    state,
    deliveryDateText: `Delivery by ${formattedDate}, before 9:00 PM`,
    shippingFee: 0,
    carrier: 'BlueDart Air Express (Direct from Tiruppur)',
    hub: 'Tiruppur Central Facility #4',
  };
}
