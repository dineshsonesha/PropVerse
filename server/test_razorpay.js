const Razorpay = require('razorpay');
const dotenv = require('dotenv');
const path = require('path');

dotenv.config({ path: path.join(__dirname, '.env') });

const testRazorpay = async () => {
  const key_id = process.env.RAZORPAY_KEY_ID;
  const key_secret = process.env.RAZORPAY_KEY_SECRET;

  console.log('Testing Razorpay keys:');
  console.log('Key ID:', key_id);
  console.log('Key Secret suffix:', key_secret ? '***' + key_secret.slice(-4) : 'MISSING');

  if (!key_id || !key_secret) {
    console.error('❌ Missing Razorpay keys in .env');
    process.exit(1);
  }

  try {
    const razorpay = new Razorpay({ key_id, key_secret });
    console.log('Attempting to create a test order...');
    const order = await razorpay.orders.create({
      amount: 100, // 1 INR
      currency: "INR",
      receipt: "test_receipt_1"
    });
    console.log('✅ Success! Order created:', order.id);
    process.exit(0);
  } catch (error) {
    console.error('❌ Failed to create Razorpay order:');
    console.error(error);
    process.exit(1);
  }
};

testRazorpay();
