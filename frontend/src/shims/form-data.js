// Shim: redirect axios's `form-data` CJS dependency to the global FormData
// available in all modern browsers and Node.js 18+
const FormDataShim = (typeof FormData !== 'undefined') ? FormData : class FormData {};
export default FormDataShim;
