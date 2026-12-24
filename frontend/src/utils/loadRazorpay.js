// Razorpay's Checkout widget only works loaded from their own script — there's
// no npm package for the browser-side part. Cached as a module-level promise
// so visiting the checkout page twice doesn't inject the <script> tag twice.
let loadingPromise = null;

export function loadRazorpayScript() {
  if (window.Razorpay) return Promise.resolve(true);
  if (loadingPromise) return loadingPromise;

  loadingPromise = new Promise((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.onload = () => resolve(true);
    script.onerror = () => {
      loadingPromise = null;
      reject(new Error("Could not load the payment widget. Check your connection and try again."));
    };
    document.body.appendChild(script);
  });
  return loadingPromise;
}
