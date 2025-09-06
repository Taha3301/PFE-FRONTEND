<script setup lang="ts">
import AdminLayout from '@/layouts/AdminLayout.vue'
import { ref, onMounted, computed, onUnmounted, watch } from 'vue';
import { useAuthStore } from '@/stores/authStore';
import { api } from '@/services/api'
import { smartFilterService } from '@/services/smartFilterService';
import { useI18n } from 'vue-i18n';
import defaultProductImage from '@/assets/default-product.jpg';

// Get i18n instance with t function
const { t } = useI18n();

// ✅ Get authenticated user
const authStore = useAuthStore();

// ✅ Search functionality
const searchTerm = ref('');
const categorySearchTerm = ref('');

// ✅ Product & Category Types
interface Product {
  id: string;
  name: string;
  description: string;
  price: number;
  stockQuantity: number;
  categoryId: number;
  discount?: number;
  imageUrls?: string[];
  marque?: string;
  taille?: string;
  poids?: number;
  reference?: string;
  slug?: string;
  characteristics?: { key: string, value: string }[];
  vatRate: number;
  shippingCost: number;
  freeShipping: boolean;
}
const pendingAdmins = ref<{ id: string; name: string; email: string }[]>([]);

const fetchPendingAdmins = async () => {
  try {
    const response = await api.get(`/entreprise-admin/pending-approvals`);
    pendingAdmins.value = response.data;
  } catch (error) {
    console.error("❌ Failed to fetch pending admins:", error);
  }
};

const approveAdmin = async (adminId: string) => {
  try {
    await api.post(`/auth/approve-admin/${adminId}`);
    pendingAdmins.value = pendingAdmins.value.filter(admin => admin.id !== adminId);
    console.log(`✅ Approved Admin: ${adminId}`);
  } catch (error) {
    console.error(`❌ Failed to approve admin ${adminId}:`, error);
  }
};

const rejectAdmin = async (adminId: string) => {
  try {
    await api.post(`/auth/reject-admin/${adminId}`);
    pendingAdmins.value = pendingAdmins.value.filter(admin => admin.id !== adminId);
    console.log(`❌ Rejected Admin: ${adminId}`);
  } catch (error) {
    console.error(`❌ Failed to reject admin ${adminId}:`, error);
  }
};
const isEntrepriseAdmin = computed(() => authStore.user?.role === "EntrepriseAdmin");

const products = ref<Product[]>([]);
const categories = ref<{ id: number; name: string; domain: { id: number; name: string } | null }[]>([]);
const selectedImages = ref<File[]>([]);
const isEditing = ref(false);
const editingProductId = ref<string | null>(null);

// ✅ Product Form Data
const productForm = ref({
  name: '',
  description: '',
  price: 0,
  stockQuantity: 50,
  categoryId: null as number | null,
  discount: 0,
  marque: '',
  taille: '',
  poids: 0,
  reference: '',
  imageUrls: [] as string[],
  characteristics: [] as { key: string, value: string }[],
  vatRate: 19, // Default VAT rate of 19%
  shippingCost: 7, // Default shipping cost
  freeShipping: false // Toggle for free shipping
});

// ✅ Computed: Show product management only for EntrepriseAdmins
const canManageProducts = computed(() => {
  return authStore.user?.isOwner || (authStore.user?.canManageProducts ?? false);
});



const toggleAdminProductAccess = async (adminId: string, status: boolean) => {
  try {
    await api.post(`/entreprise-admin/toggle-product-access/${adminId}`, { canManageProducts: status });

    console.log(`✅ Updated admin (${adminId}): ${status ? "Can Manage Products" : "Restricted"}`);

    // ✅ Immediately refresh the user data so the frontend updates
    await authStore.fetchUserData(); 

  } catch (error) {
    console.error(`❌ Failed to update admin ${adminId}:`, error);
  }
};



// ✅ Fetch Categories
const fetchCategories = async () => {
  try {
    const response = await api.get('/categories');
    categories.value = response.data.$values || response.data;
    console.log('✅ Categories:', categories.value);

    if (categories.value.length > 0 && !productForm.value.categoryId) {
      productForm.value.categoryId = categories.value[0].id;
    }
  } catch (error) {
    console.error('❌ Failed to fetch categories:', error);
  }
};

// ✅ Fetch Products
const fetchProducts = async () => {
  if (!authStore.user?.entrepriseId) return;

  try {
    const response = await api.get(`/Product/enterprise/${authStore.user.entrepriseId}`);
    products.value = response.data.$values || response.data;

    // ✅ Ensure categories are fetched before processing products
    if (categories.value.length === 0) {
      await fetchCategories(); // Fetch categories if not already fetched
    }

    console.log("✅ Products Updated:", products.value);
  } catch (error) {
    console.error("❌ Failed to fetch products:", error);
  }
};


// ✅ Handle Multiple Image Uploads
const handleImageUpload = (event: Event) => {
  const target = event.target as HTMLInputElement;
  if (target.files) {
    selectedImages.value = [...selectedImages.value, ...Array.from(target.files)];
    console.log('📸 Selected Images:', selectedImages.value);
  }
};

// ✅ Remove Selected Image Before Upload
const removeSelectedImage = (index: number) => {
  selectedImages.value.splice(index, 1);
};

// ✅ Get Product Images (Return all or placeholder)
const getProductImages = (product: Product) => {
  return Array.isArray(product.imageUrls) && product.imageUrls.length > 0 ? product.imageUrls : [defaultProductImage];
};

// ✅ Create or Update Product
const saveProduct = async () => {
  const apiKey = localStorage.getItem("apiKey");
  if (!apiKey) {
    console.error("❌ No API Key found, user may not be logged in.");
    return;
  }

  // Validate all required fields
  const requiredFields = [
    { field: 'name', value: productForm.value.name, message: 'Product name is required' },
    { field: 'description', value: productForm.value.description, message: 'Description is required' },
    { field: 'price', value: productForm.value.price > 0, message: 'Price must be greater than 0' },
    { field: 'stockQuantity', value: productForm.value.stockQuantity > 0, message: 'Stock quantity must be greater than 0' },
    { field: 'categoryId', value: productForm.value.categoryId, message: 'Category must be selected' },
    { field: 'marque', value: productForm.value.marque, message: 'Brand is required' },
    { field: 'poids', value: productForm.value.poids > 0, message: 'Weight must be greater than 0' },
  ];

  // Special validation for taille - can't be "0" but can be any other value
  if (!productForm.value.taille || productForm.value.taille.trim() === '') {
    console.error("❌ Size field is empty!");
    const toast = (window as any).toast;
    if (toast && toast.error) {
      toast.error(tWithFallback('adminPanel.products.validation.tailleRequired', 'Size is required'), {
        autoClose: 5000
      });
    }
    return;
  } else if (productForm.value.taille === '0') {
    console.error("❌ Size field can't be 0!");
    const toast = (window as any).toast;
    if (toast && toast.error) {
      toast.error(tWithFallback('adminPanel.products.validation.tailleCannotBeZero', 'Size cannot be 0'), {
        autoClose: 5000
      });
    }
    return;
  }

  for (const field of requiredFields) {
    if (!field.value) {
      console.error(`❌ Validation failed: ${field.message}`);
      const toast = (window as any).toast;
      if (toast && toast.error) {
        toast.error(tWithFallback(`adminPanel.products.validation.${field.field}Required`, field.message), {
          autoClose: 5000
        });
      }
      return;
    }
  }

  // Validate all characteristic keys for French terms before proceeding
  if (productForm.value.characteristics.length > 0) {
    const frenchKeysFound = productForm.value.characteristics.filter(char => 
      containsFrenchWords(char.key)
    );
    
    if (frenchKeysFound.length > 0) {
      console.error("❌ French terms detected in characteristic keys");
      const toast = (window as any).toast;
      if (toast && toast.error) {
        toast.error(tWithFallback('adminPanel.products.validation.frenchTermsDetected', 'French terms detected in characteristic keys'), {
          autoClose: 7000
        });
        
        // Highlight the problematic characteristic fields
        frenchKeysFound.forEach(char => {
          toast.warning(tWithFallback('adminPanel.products.validation.changeToEnglish', 'Please change "{key}" to English', { key: char.key }), {
            autoClose: 5000
          });
        });
      }
      return; // Prevent form submission
    }
  }

  try {
    const formData = new FormData();
    formData.append("name", productForm.value.name);
    formData.append("description", productForm.value.description);
    formData.append("price", productForm.value.price.toString());
    formData.append("stockQuantity", productForm.value.stockQuantity.toString());
    formData.append("categoryId", productForm.value.categoryId.toString());
    formData.append("discount", productForm.value.discount?.toString() || "0");
    formData.append("marque", productForm.value.marque);
    formData.append("taille", productForm.value.taille);
    formData.append("poids", productForm.value.poids.toString());
    formData.append("reference", productForm.value.reference);
    formData.append("vatRate", productForm.value.vatRate.toString());
    formData.append("shippingCost", productForm.value.freeShipping ? "0" : productForm.value.shippingCost.toString());
    formData.append("freeShipping", productForm.value.freeShipping.toString());

    // ✅ Add characteristics to form data
    if (productForm.value.characteristics.length > 0) {
      productForm.value.characteristics.forEach((char, index) => {
        formData.append(`Characteristics[${index}].Key`, char.key);
        formData.append(`Characteristics[${index}].Value`, char.value);
      });
    }

    // ✅ Handle images differently for create vs update
    if (isEditing.value && editingProductId.value) {
      // For updates, send both existing and new images
      // Send each existing image URL as a separate form field
      productForm.value.imageUrls.forEach((url, index) => {
        formData.append(`ExistingImageUrls[${index}]`, url);
      });
    }

    // ✅ Attach new images
    selectedImages.value.forEach((image) => {
      formData.append("images", image);
    });

    const headers = {
      "X-API-Key": apiKey,
      "Content-Type": "multipart/form-data",
    };

    if (isEditing.value && editingProductId.value) {
      await api.put(`/Product/${editingProductId.value}`, formData, { headers });
      console.log("✅ Product updated:", editingProductId.value);
    } else {
      await api.post("/Product", formData, { headers });
      console.log("✅ New product created.");
    }

    fetchProducts();
    resetForm();
  } catch (error) {
    console.error("❌ Failed to save product:", error);
  }
};



// ✅ Set Product for Editing
const editProduct = (product: Product) => {
  isEditing.value = true;
  editingProductId.value = product.id;

  console.log('Editing product:', product); // Debug log

  // Fix: handle both array and {$values: []} formats for characteristics
  let characteristics = [];
  if (Array.isArray(product.characteristics)) {
    characteristics = product.characteristics;
  } else if (product.characteristics && Array.isArray(product.characteristics.$values)) {
    characteristics = product.characteristics.$values;
  }

  productForm.value = {
    name: product.name,
    description: product.description,
    price: product.price,
    stockQuantity: product.stockQuantity,
    categoryId: product.categoryId,
    discount: product.discount ?? 0,
    marque: product.marque ?? '',
    taille: product.taille ?? '',
    poids: product.poids ?? 0, 
    reference: product.reference ?? '',
    imageUrls: product.imageUrls ?? [],
    characteristics: characteristics,
    vatRate: Number(product.vatRate ?? 19),
    shippingCost: Number(product.shippingCost ?? 7),
    freeShipping: product.freeShipping ?? false
  };

  selectedImages.value = [];
};

// ✅ Reset Form
const resetForm = () => {
  productForm.value = {
    name: '',
    description: '',
    price: 0,
    stockQuantity: 50,
    categoryId: categories.value[0]?.id || null,
    discount: 0,
    marque: '',
    taille: '',
    poids: 0,
    reference: '',
    imageUrls: [],
    characteristics: [],
    vatRate: 19,
    shippingCost: 7,
    freeShipping: false
  };
  selectedImages.value = [];
  isEditing.value = false;
  editingProductId.value = null;
};

// ✅ Delete a Product
const deleteProduct = async (productId: string) => {
  try {
    await api.delete(`/Product/${productId}`);
    console.log(`✅ Product ${productId} deleted`);
    products.value = products.value.filter(product => product.id !== productId);
  } catch (error) {
    console.error(`❌ Failed to delete product ${productId}:`, error);
  }
};
// ✅ Function to Generate Image Preview from File
const getImagePreview = (file: File) => {
  return URL.createObjectURL(file);
};
const isOwner = computed(() => authStore.user?.isOwner === true);
const contactOwner = async () => {
  try {
    // Get the enterprise ID from the authenticated user
    const entrepriseId = authStore.user?.entrepriseId;
    if (!entrepriseId) {
      console.error("❌ Enterprise ID not found");
      return;
    }
    
    // Fetch enterprise details to get owner's email
    const response = await api.get(`/entreprises/${entrepriseId}`);
    
    if (response.data && response.data.owner && response.data.owner.email) {
      const ownerEmail = response.data.owner.email;
      const subject = encodeURIComponent("Demande d'accès");
      const body = encodeURIComponent("Bonjour, je souhaite obtenir l'accès à la gestion des produits.");
      
      // Create and open mailto link
      const mailtoLink = `mailto:${ownerEmail}?subject=${subject}&body=${body}`;
      window.location.href = mailtoLink;
    } else {
      console.error("❌ Owner email not found");
      alert(t('adminPanel.products.contactOwnerMessage', "Please contact the enterprise owner for access."));
    }
  } catch (error) {
    console.error("❌ Error fetching owner email:", error);
    alert(t('adminPanel.products.contactOwnerMessage', "Please contact the enterprise owner for access."));
  }
};

import { useRouter } from 'vue-router'
const router = useRouter()

onMounted(() => {
  console.log("👀 Checking role access...")

  const user = authStore.user

  // ❌ Kick unauthorized users
  if (!user || (user.role !== "EntrepriseAdmin" && !user.isOwner)) {
    console.warn("⛔ Unauthorized access! Redirecting to login...")
    router.push('/login')
    return
  }

  // ✅ Still check product permission (UI-based)
  if (!canManageProducts.value) {
    console.warn("🔒 You are restricted (can't manage products).")

    // You can still show a message instead of blocking the page
    // We already have a warning UI for this, so no redirect here
    return
  }

  // ✅ Load product-related data
  fetchCategories()
  fetchProducts()

  // ✅ If owner, fetch pending admins (not required for regular admins)
  if (isOwner.value) {
    fetchPendingAdmins()
  }

  // Add and remove event listener
  document.addEventListener('click', handleClickOutside);
})

// Cleanup event listener when component is unmounted
onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
});

// Add a new characteristic field to the product
const addCharacteristic = () => {
  productForm.value.characteristics.push({ key: '', value: '' });
};

// Remove a characteristic field from the product
const removeCharacteristic = (index: number) => {
  productForm.value.characteristics.splice(index, 1);
};

// Whitelist of known English words that might be falsely detected as French
const englishWhitelist = ["resolution", "connection", "information", "color", "size", "material", "resistance"];

// Check if a key contains French words
const containsFrenchWords = (key: string): boolean => {
  // 1. Predefined list of common French keys
  const frenchKeys = [
    "couleur", "taille", "matière", "poids", "volume", "hauteur", "largeur",
    "épaisseur", "qualité", "résolution", "connectivité", "marque", "matériel",
    "capacité", "longueur", "puissance", "vitesse"
  ];
  
  const words = key.trim().toLowerCase().split(/\s+/);
  
  // Direct match with common French keys
  if (words.some(word => frenchKeys.includes(word))) {
    return true;
  }
  
  // 2. Detect accented characters
  const hasAccent = /[éèêëàâäôöûüùïîçñ]/i.test(key);
  
  // 3. Check for French word patterns (common suffixes)
  const hasFrenchSuffix = words.some(word =>
    /(?:eur|ité|age|ance|tion|ment|ence)$/i.test(word) && !englishWhitelist.includes(word)
  );
  
  return hasAccent || hasFrenchSuffix;
};

// Validate characteristic key and show warning if needed
const validateCharacteristicKey = (key: string, index: number) => {
  // Normalize key to lowercase but preserve multi-word keys
  const normalizedKey = key.trim().toLowerCase();
  productForm.value.characteristics[index].key = normalizedKey;
  
  const toast = (window as any).toast;
  if (!toast || !toast.warning) return;
  
  // Check if key contains French words
  if (containsFrenchWords(key)) {
    // Determine the type of French detection for a more specific message
    if (/[éèêëàâäôöûüùïîçñ]/i.test(key)) {
      toast.warning(tWithFallback('adminPanel.products.validation.accentedChars', 'Accented characters detected'), {
        autoClose: 5000
      });
    } else if (key.split(/\s+/).some(word => /(?:eur|ité|age|ance|tion|ment|ence)$/i.test(word) && !englishWhitelist.includes(word))) {
      toast.warning(tWithFallback('adminPanel.products.validation.looksFrench', 'The key "{key}" looks like French', { key }), {
        autoClose: 5000
      });
    } else {
      toast.warning(tWithFallback('adminPanel.products.validation.useEnglishTerms', 'Please use English terms for "{key}"', { key }), {
        autoClose: 5000
      });
    }
    
    // Suggest English alternative if possible
    const suggestions = {
      "couleur": "color",
      "taille": "size",
      "matière": "material",
      "poids": "weight",
      "volume": "volume",
      "hauteur": "height",
      "largeur": "width",
      "épaisseur": "thickness",
      "qualité": "quality",
      "résolution": "resolution",
      "connectivité": "connectivity",
      "marque": "brand",
      "capacité": "capacity",
      "longueur": "length",
      "puissance": "power"
    };
    
    // Check if any word in the key matches a suggestion
    const firstWord = key.trim().toLowerCase().split(/\s+/)[0];
    if (suggestions[firstWord]) {
      toast.info(tWithFallback('adminPanel.products.validation.suggestedTerm', 'Suggested term: {term}', { term: suggestions[firstWord] }), {
        autoClose: 5000
      });
    }
  }
};

// ✅ Filtered products based on search term
const filteredProducts = computed(() => {
  if (!searchTerm.value.trim()) return products.value;
  
  const term = searchTerm.value.toLowerCase().trim();
  return products.value.filter(product => 
    product.name.toLowerCase().includes(term) || 
    product.description.toLowerCase().includes(term) ||
    product.reference?.toLowerCase().includes(term) ||
    product.marque?.toLowerCase().includes(term) ||
    (categories.value.find(c => c.id === product.categoryId)?.name || "").toLowerCase().includes(term)
  );
});

// ✅ Filtered categories based on search
const filteredCategories = computed(() => {
  if (!categorySearchTerm.value.trim()) return categories.value;
  
  const term = categorySearchTerm.value.toLowerCase().trim();
  return categories.value.filter(category => 
    category.name.toLowerCase().includes(term) || 
    category.domain?.name?.toLowerCase().includes(term)
  );
});

// Category dropdown state
const showCategoryDropdown = ref(false);
const categoryDropdownRef = ref(null);

const toggleCategoryDropdown = () => {
  showCategoryDropdown.value = !showCategoryDropdown.value;
};

// Close dropdown when clicking outside
const handleClickOutside = (event) => {
  if (categoryDropdownRef.value && !categoryDropdownRef.value.contains(event.target)) {
    showCategoryDropdown.value = false;
  }
};

const selectCategory = (category) => {
  productForm.value.categoryId = category.id;
  showCategoryDropdown.value = false;
  categorySearchTerm.value = '';
};

const getSelectedCategoryName = computed(() => {
  const category = categories.value.find(c => c.id === productForm.value.categoryId);
  return category ? `${category.name} (${category.domain?.name || t('adminPanel.products.noDomain')})` : t('adminPanel.products.selectCategory', 'Select a category');
});

// ✅ Translation fallbacks for new keys
const translations = {
  searchCategory: 'Search categories...',
  noMatchingCategories: 'No matching categories found',
  selectCategory: 'Select a category',
  sizeRequired: 'Size field is required',
  required: 'required',
  // Validation messages
  nameRequired: 'Product name is required',
  descriptionRequired: 'Description is required',
  priceRequired: 'Price must be greater than 0',
  stockQuantityRequired: 'Stock quantity must be greater than 0',
  categoryIdRequired: 'Category must be selected',
  marqueRequired: 'Brand is required',
  tailleRequired: 'Size is required',
  tailleCannotBeZero: 'Size cannot be 0',
  poidsRequired: 'Weight must be greater than 0',
  frenchTermsDetected: 'French terms detected in characteristic keys',
  changeToEnglish: 'Please change "{key}" to English',
  accentedChars: 'Accented characters detected',
  looksFrench: 'The key "{key}" looks like French',
  useEnglishTerms: 'Please use English terms for "{key}"',
  suggestedTerm: 'Suggested term: {term}'
};

// Custom t function with fallbacks for new keys
const tWithFallback = (key, fallback) => {
  // First try the translation key
  const translated = t(key);
  // If it's the same as the key, it means translation is missing, use fallback
  return translated === key ? (fallback || translations[key.split('.').pop()] || key) : translated;
};

// ✅ Characteristic key and value suggestions
const characteristicKeysSuggestions = ref<string[]>([]);
const characteristicValuesSuggestions = ref<Record<string, string[]>>({});
const showSuggestionsForIndex = ref<number | null>(null);
const showValueSuggestionsForIndex = ref<number | null>(null);
const keySuggestionsFilter = ref('');
const valueSuggestionsFilter = ref('');
const keySuggestionsDropdownRefs = ref<Map<number, HTMLElement>>(new Map());
const valueSuggestionsDropdownRefs = ref<Map<number, HTMLElement>>(new Map());

// Set dropdown ref for an index
const setKeySuggestionDropdownRef = (el: any, index: number) => {
  if (el) {
    keySuggestionsDropdownRefs.value.set(index, el);
  } else {
    keySuggestionsDropdownRefs.value.delete(index);
  }
};

// Set value dropdown ref for an index
const setValueSuggestionDropdownRef = (el: any, index: number) => {
  if (el) {
    valueSuggestionsDropdownRefs.value.set(index, el);
  } else {
    valueSuggestionsDropdownRefs.value.delete(index);
  }
};

// ✅ Watch for category changes to fetch suggestion keys
watch(() => productForm.value.categoryId, async (newCategoryId) => {
  if (newCategoryId) {
    try {
      characteristicKeysSuggestions.value = await smartFilterService.getCategoryKeys(newCategoryId);
      console.log('✅ Loaded characteristic key suggestions:', characteristicKeysSuggestions.value);
      
      // Reset the values suggestions since we have a new category
      characteristicValuesSuggestions.value = {};
    } catch (error) {
      console.error('❌ Failed to load characteristic key suggestions:', error);
      characteristicKeysSuggestions.value = [];
    }
  } else {
    characteristicKeysSuggestions.value = [];
    characteristicValuesSuggestions.value = {};
  }
});

// ✅ Filtered suggestions based on what user is typing
const getFilteredKeySuggestions = (input: string) => {
  console.log('Getting key suggestions for:', input);
  console.log('Available key suggestions:', characteristicKeysSuggestions.value);
  
  if (!input) return characteristicKeysSuggestions.value;
  
  const lowerInput = input.toLowerCase();
  return characteristicKeysSuggestions.value.filter(key => 
    key.toLowerCase().includes(lowerInput)
  );
};

// ✅ Fetch values for a specific key
const fetchValuesForKey = async (key: string) => {
  if (!productForm.value.categoryId || !key) return;
  
  console.log(`Fetching values for key "${key}" in category ${productForm.value.categoryId}`);
  
  try {
    // Check if we already have values for this key
    if (!characteristicValuesSuggestions.value[key]) {
      const values = await smartFilterService.getKeyValues(productForm.value.categoryId, key);
      characteristicValuesSuggestions.value[key] = values;
      console.log(`✅ Loaded values for key "${key}":`, values);
    } else {
      console.log(`Using cached values for key "${key}":`, characteristicValuesSuggestions.value[key]);
    }
  } catch (error) {
    console.error(`❌ Failed to load values for key "${key}":`, error);
  }
};

// ✅ Get filtered value suggestions
const getFilteredValueSuggestions = (key: string, input: string) => {
  const values = characteristicValuesSuggestions.value[key] || [];
  if (!input) return values;
  
  const lowerInput = input.toLowerCase();
  return values.filter(value => 
    value.toLowerCase().includes(lowerInput)
  );
};

// ✅ Handle key suggestions dropdown
const openSuggestions = (index: number) => {
  showSuggestionsForIndex.value = index;
  keySuggestionsFilter.value = ''; // Reset filter when opening
  
  // Add a click handler to close the dropdown when clicking outside
  document.addEventListener('click', handleClickOutsideKeyDropdown);
};

// Handle clicks outside the key dropdown
const handleClickOutsideKeyDropdown = (event: MouseEvent) => {
  if (showSuggestionsForIndex.value === null) return;
  
  const target = event.target as HTMLElement;
  const dropdown = keySuggestionsDropdownRefs.value.get(showSuggestionsForIndex.value);
  
  // If no dropdown or target is inside dropdown, do nothing
  if (!dropdown) return;
  
  // Check if clicking inside the dropdown or on the search input
  if (!dropdown.contains(target) && 
      !target.classList.contains('key-search-input') && 
      !target.closest('.key-input-container')) {
    closeSuggestions();
  }
};

// Normalize characteristic key to lowercase
const normalizeCharacteristicKey = (index: number) => {
  if (productForm.value.characteristics[index].key) {
    const normalizedKey = productForm.value.characteristics[index].key.trim();
    productForm.value.characteristics[index].key = normalizedKey;
  }
};

const closeSuggestions = () => {
  showSuggestionsForIndex.value = null;
  keySuggestionsFilter.value = ''; // Reset filter when closing
  document.removeEventListener('click', handleClickOutsideKeyDropdown);
};

const selectSuggestion = (index: number, suggestion: string) => {
  productForm.value.characteristics[index].key = suggestion;
  keySuggestionsFilter.value = ''; // Reset filter when selecting
  
  // Fetch values for this key
  fetchValuesForKey(suggestion);
  
  // Close the suggestions dropdown
  closeSuggestions();
};

// ✅ Handle value suggestions dropdown
const openValueSuggestions = async (index: number) => {
  const key = productForm.value.characteristics[index].key;
  if (key) {
    // Fetch values for this key if we don't have them yet
    await fetchValuesForKey(key);
    showValueSuggestionsForIndex.value = index;
    valueSuggestionsFilter.value = ''; // Reset filter when opening
    
    // Add a click handler to close the dropdown when clicking outside
    document.addEventListener('click', handleClickOutsideValueDropdown);
  }
};

// Handle clicks outside the value dropdown
const handleClickOutsideValueDropdown = (event: MouseEvent) => {
  if (showValueSuggestionsForIndex.value === null) return;
  
  const target = event.target as HTMLElement;
  const dropdown = valueSuggestionsDropdownRefs.value.get(showValueSuggestionsForIndex.value);
  
  // If no dropdown or target is inside dropdown, do nothing
  if (!dropdown) return;
  
  // Check if clicking inside the dropdown or on the search input
  if (!dropdown.contains(target) && 
      !target.classList.contains('value-search-input') && 
      !target.closest('.value-input-container')) {
    closeValueSuggestions();
  }
};

const closeValueSuggestions = () => {
  showValueSuggestionsForIndex.value = null;
  valueSuggestionsFilter.value = ''; // Reset filter when closing
  document.removeEventListener('click', handleClickOutsideValueDropdown);
};

const selectValueSuggestion = (index: number, suggestion: string) => {
  productForm.value.characteristics[index].value = suggestion;
  valueSuggestionsFilter.value = ''; // Reset filter when selecting
  
  // Close the suggestions dropdown
  closeValueSuggestions();
};

// Cleanup event listeners when component is unmounted
onUnmounted(() => {
  document.removeEventListener('click', handleClickOutside);
  document.removeEventListener('click', handleClickOutsideKeyDropdown);
  document.removeEventListener('click', handleClickOutsideValueDropdown);
});

</script>

<template>
    <AdminLayout>

<!-- 🚫 Restriction Message -->
<div v-if="!canManageProducts" class="flex flex-col items-center bg-red-100 p-6 rounded shadow-md max-w-lg mx-auto mt-10">
  <h3 class="text-xl font-semibold text-red-700">❌ {{ $t('adminPanel.products.restricted') }}</h3>
  <p class="text-gray-700 text-center mt-2">
    {{ $t('adminPanel.products.restrictedMessage') }}
  </p>
  
  <div class="mt-4 flex space-x-4">
    <router-link to="/" class="bg-blue-500 text-white px-4 py-2 rounded hover:bg-blue-600">🏠 {{ $t('adminPanel.products.goToHome') }}</router-link>
    <button @click="contactOwner" class="bg-green-500 text-white px-4 py-2 rounded hover:bg-green-600">
      📞 {{ $t('adminPanel.products.contactOwner') }}
    </button>
  </div>
</div>


   <div class="min-h-screen bg-gradient-to-b from-gray-900 to-gray-800 flex flex-col items-center p-6">
    <div class="bg-gray-800 shadow-md border border-gray-700 rounded-lg p-6 w-full max-w-6xl">
      <h2 class="text-3xl font-bold text-center bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent mb-6">{{ $t('adminPanel.products.manageProducts') }}</h2>

      <!-- ✅ Product Form -->
      <div v-if="canManageProducts" class="mb-6 w-full">

        <h3 class="text-xl font-semibold mb-3 text-indigo-300">{{ isEditing ? $t('adminPanel.products.editProduct') : $t('adminPanel.products.addNewProduct') }}</h3>
        <div class="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label class="block font-medium text-gray-300">{{ $t('adminPanel.products.productName') }} <span class="text-red-500">*</span></label>
            <input v-model="productForm.name" class="p-2 border border-gray-600 rounded w-full bg-gray-700 text-gray-200" :placeholder="$t('adminPanel.products.productName')" />
          </div>
          <div>
            <label class="block font-medium text-gray-300">{{ $t('adminPanel.products.description') }} <span class="text-red-500">*</span></label>
            <input v-model="productForm.description" class="p-2 border border-gray-600 rounded w-full bg-gray-700 text-gray-200" :placeholder="$t('adminPanel.products.description')" />
          </div>
          <div>
            <label class="block font-medium text-gray-300">{{ $t('adminPanel.products.price') }} <span class="text-red-500">*</span></label>
            <input v-model.number="productForm.price" type="number" class="p-2 border border-gray-600 rounded w-full bg-gray-700 text-gray-200" :placeholder="$t('adminPanel.products.price')" />
          </div>
          <div>
            <label class="block font-medium text-gray-300">{{ $t('adminPanel.products.stockQuantity') }} <span class="text-red-500">*</span></label>
            <input v-model.number="productForm.stockQuantity" type="number" class="p-2 border border-gray-600 rounded w-full bg-gray-700 text-gray-200" :placeholder="$t('adminPanel.products.stockQuantity')" />
          </div>
          <div>
            <label class="block font-medium text-gray-300">{{ $t('adminPanel.products.category') }} <span class="text-red-500">*</span></label>
            <div class="relative" ref="categoryDropdownRef">
              <!-- Custom dropdown trigger -->
              <div 
                @click="toggleCategoryDropdown" 
                class="p-2 border border-gray-600 rounded w-full bg-gray-700 text-gray-200 cursor-pointer flex justify-between items-center"
              >
                <span>{{ getSelectedCategoryName }}</span>
                <svg 
                  xmlns="http://www.w3.org/2000/svg" 
                  class="h-5 w-5" 
                  :class="{'transform rotate-180': showCategoryDropdown}" 
                  fill="none" 
                  viewBox="0 0 24 24" 
                  stroke="currentColor"
                >
                  <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 9l-7 7-7-7" />
                </svg>
              </div>
              
              <!-- Dropdown with search and scrollable list -->
              <div v-if="showCategoryDropdown" class="absolute z-50 mt-1 w-full bg-gray-800 border border-gray-600 rounded-lg shadow-lg">
                <!-- Search input -->
                <div class="p-2 border-b border-gray-600">
                  <div class="relative">
                    <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
                      <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
                      </svg>
                    </div>
                    <input 
                      v-model="categorySearchTerm" 
                      type="text" 
                      class="bg-gray-700 border border-gray-600 text-gray-200 text-sm rounded-lg block w-full pl-10 p-2 focus:ring-indigo-500 focus:border-indigo-500" 
                      :placeholder="tWithFallback('adminPanel.products.searchCategory')"
                    >
                  </div>
                </div>
                
                <!-- Scrollable options list -->
                <div class="max-h-48 overflow-y-auto custom-scrollbar">
                  <div 
                    v-for="category in filteredCategories" 
                    :key="category.id" 
                    @click="selectCategory(category)"
                    class="p-2 hover:bg-gray-700 cursor-pointer text-gray-200"
                  >
                    {{ category.name }} ({{ category.domain?.name || $t('adminPanel.products.noDomain') }})
                  </div>
                  
                  <!-- No results message -->
                  <div v-if="filteredCategories.length === 0" class="p-3 text-center text-gray-400 italic">
                    {{ tWithFallback('adminPanel.products.noMatchingCategories') }}
                  </div>
                </div>
              </div>
            </div>
          </div>
          <div>
            <label class="block font-medium text-gray-300">{{ $t('adminPanel.products.discount') }}</label>
            <input v-model.number="productForm.discount" type="number" class="p-2 border border-gray-600 rounded w-full bg-gray-700 text-gray-200" :placeholder="$t('adminPanel.products.discount')" />
          
          </div>
          <div>
            <label class="block font-medium text-gray-300">{{ $t('adminPanel.products.marque') }} <span class="text-red-500">*</span></label>
            <input v-model="productForm.marque" :placeholder="$t('adminPanel.products.marque')" class="p-2 border border-gray-600 rounded w-full bg-gray-700 text-gray-200" />
          </div>
          <div>
            <label class="block font-medium text-gray-300">{{ $t('adminPanel.products.taille') }} <span class="text-red-500">*</span></label>
            <input v-model="productForm.taille" :placeholder="$t('adminPanel.products.taille')" class="p-2 border border-gray-600 rounded w-full bg-gray-700 text-gray-200" />
          </div>
          <div>
            <label class="block font-medium text-gray-300">{{ $t('adminPanel.products.poids') }} <span class="text-red-500">*</span></label>
            <input v-model="productForm.poids" :placeholder="$t('adminPanel.products.poids')" type="number" class="p-2 border border-gray-600 rounded w-full bg-gray-700 text-gray-200" />
          </div>
          <div>
            <label class="block font-medium text-gray-300">{{ $t('adminPanel.products.reference') }}</label>
            <input v-model="productForm.reference" placeholder="Optional - Auto-generated if empty" class="p-2 border border-gray-600 rounded w-full bg-gray-700 text-gray-200" />
          </div>
          
          <!-- VAT Rate -->
          <div>
            <label class="block font-medium text-gray-300">{{ $t('adminPanel.products.vatRate') }}</label>
            <select v-model="productForm.vatRate" class="p-2 border border-gray-600 rounded w-full bg-gray-700 text-gray-200">
              <option value="0">0%</option>
              <option value="7">7%</option>
              <option value="19">19%</option>
            </select>
          </div>

          <!-- Shipping Cost -->
          <div>
            <label class="block font-medium text-gray-300">{{ $t('adminPanel.products.shippingCost') }}</label>
            <div class="flex items-center gap-2">
              <input 
                v-model.number="productForm.shippingCost" 
                type="number" 
                :disabled="productForm.freeShipping"
                class="p-2 border border-gray-600 rounded w-full bg-gray-700 text-gray-200" 
                :placeholder="$t('adminPanel.products.shippingCost')"
              />
              <div class="flex items-center">
                <input 
                  type="checkbox" 
                  v-model="productForm.freeShipping" 
                  class="w-4 h-4 text-blue-600 bg-gray-700 border-gray-600 rounded focus:ring-blue-500"
                />
                <label class="ml-2 text-sm text-gray-300">{{ $t('adminPanel.products.freeShipping') }}</label>
              </div>
            </div>
          </div>
          
          <!-- Product Characteristics Section -->
          <div class="mb-6">
            <h3 class="text-lg font-semibold mb-2">{{ t('adminPanel.products.form.characteristics') }}</h3>
            <p class="text-sm text-gray-500 mb-2">{{ t('adminPanel.products.form.characteristicsHelp') }}</p>
            
            <div v-if="productForm.characteristics.length === 0" class="text-gray-400 italic mb-2">
              {{ t('adminPanel.products.form.noCharacteristics') }}
            </div>
            
            <button @click="addCharacteristic" type="button"
              class="bg-blue-600 hover:bg-blue-700 text-white py-1 px-3 rounded text-sm mb-3">
              <i class="fas fa-plus mr-1"></i> {{ t('adminPanel.products.form.addCharacteristic') }}
            </button>
            
            <div v-for="(char, index) in productForm.characteristics" :key="index" class="flex space-x-2 mb-2">
              <!-- Key input with suggestions -->
              <div class="w-1/2 relative key-input-container">
                <input type="text" v-model="char.key" 
                  @input="normalizeCharacteristicKey(index)"
                  @focus="openSuggestions(index)" 
                  @click="openSuggestions(index)"
                  placeholder="Key (e.g. 'Color')" 
                  class="w-full rounded border border-gray-600 p-2 text-sm bg-gray-700 text-gray-200" />
                
                <!-- Key suggestions dropdown -->
                <div v-if="showSuggestionsForIndex === index && characteristicKeysSuggestions.length > 0" 
                  class="absolute z-10 bg-gray-800 border border-gray-600 rounded shadow-lg mt-1 w-full"
                  :ref="el => setKeySuggestionDropdownRef(el, index)">
                  <!-- Search input for key suggestions -->
                  <div class="p-2 border-b border-gray-600">
                    <input
                      type="text"
                      v-model="keySuggestionsFilter"
                      class="w-full p-1.5 bg-gray-700 border border-gray-600 rounded text-sm text-gray-200 key-search-input"
                      :placeholder="t('adminPanel.products.form.searchKeys')"
                      @click.stop
                      @focus.stop
                    />
                  </div>
                  <!-- Scrollable suggestions list -->
                  <div class="max-h-40 overflow-y-auto custom-scrollbar">
                    <div v-for="suggestion in getFilteredKeySuggestions(keySuggestionsFilter || char.key)" :key="suggestion"
                      @click="selectSuggestion(index, suggestion)"
                      class="p-2 hover:bg-gray-700 cursor-pointer text-sm text-gray-200">
                      {{ suggestion }}
                    </div>
                    <!-- No suggestions message -->
                    <div v-if="getFilteredKeySuggestions(keySuggestionsFilter || char.key).length === 0" 
                      class="p-2 text-gray-400 text-sm text-center italic">
                      {{ t('adminPanel.products.form.noMatchingKeys') }}
                    </div>
                  </div>
                </div>
              </div>
              
              <!-- Value input with suggestions -->
              <div class="w-1/2 relative value-input-container">
                <input type="text" v-model="char.value" 
                  @focus="openValueSuggestions(index)" 
                  @click="openValueSuggestions(index)"
                  placeholder="Value (e.g. 'Blue')" 
                  class="w-full rounded border border-gray-600 p-2 text-sm bg-gray-700 text-gray-200" />
                
                <!-- Value suggestions dropdown -->
                <div v-if="showValueSuggestionsForIndex === index && 
                           char.key && 
                           characteristicValuesSuggestions[char.key] && 
                           characteristicValuesSuggestions[char.key].length > 0" 
                  class="absolute z-10 bg-gray-800 border border-gray-600 rounded shadow-lg mt-1 w-full"
                  :ref="el => setValueSuggestionDropdownRef(el, index)">
                  <!-- Search input for value suggestions -->
                  <div class="p-2 border-b border-gray-600">
                    <input
                      type="text"
                      v-model="valueSuggestionsFilter"
                      class="w-full p-1.5 bg-gray-700 border border-gray-600 rounded text-sm text-gray-200 value-search-input"
                      :placeholder="t('adminPanel.products.form.searchValues')"
                      @click.stop
                      @focus.stop
                    />
                  </div>
                  <!-- Scrollable suggestions list -->
                  <div class="max-h-40 overflow-y-auto custom-scrollbar">
                    <div v-for="suggestion in getFilteredValueSuggestions(char.key, valueSuggestionsFilter || char.value)" :key="suggestion"
                      @click="selectValueSuggestion(index, suggestion)"
                      class="p-2 hover:bg-gray-700 cursor-pointer text-sm text-gray-200">
                      {{ suggestion }}
                    </div>
                    <!-- No suggestions message -->
                    <div v-if="getFilteredValueSuggestions(char.key, valueSuggestionsFilter || char.value).length === 0" 
                      class="p-2 text-gray-400 text-sm text-center italic">
                      {{ t('adminPanel.products.form.noMatchingValues') }}
                    </div>
                  </div>
                </div>
              </div>
              
              <button @click="removeCharacteristic(index)" type="button"
                class="bg-red-600 hover:bg-red-700 text-white py-1 px-2 rounded">
                <i class="fas fa-trash"></i>
              </button>
            </div>
          </div>
          
          <div class="md:col-span-2">
            <label class="block font-medium text-gray-300">{{ $t('adminPanel.products.productImages') }}</label>
            
            <!-- Show existing images when editing -->
            <div v-if="isEditing && productForm.imageUrls.length > 0" class="mb-4">
              <h4 class="text-sm font-medium text-gray-400 mb-2">{{ $t('adminPanel.products.currentImages') }}</h4>
              <div class="flex flex-wrap gap-2">
                <div v-for="(imageUrl, index) in productForm.imageUrls" :key="'existing-' + index" class="relative">
                  <img :src="imageUrl" class="w-16 h-16 object-cover rounded border border-gray-600" />
                  <button 
                    @click="productForm.imageUrls.splice(index, 1)" 
                    class="absolute top-0 right-0 bg-red-600 text-white px-1 rounded text-xs"
                    title="Remove image"
                  >
                    X
                  </button>
                </div>
              </div>
            </div>

            <!-- Upload new images -->
            <div class="mt-2">
              <label class="block text-sm text-gray-400 mb-2">
                {{ isEditing ? $t('adminPanel.products.addNewImages') : $t('adminPanel.products.uploadImages') }}
              </label>
              <input 
                type="file" 
                multiple 
                accept="image/*"
                @change="handleImageUpload" 
                class="p-2 border border-gray-600 rounded w-full bg-gray-700 text-gray-200" 
              />
              
              <!-- Preview Selected Images Before Upload -->
              <div v-if="selectedImages.length > 0" class="mt-4">
                <h4 class="text-sm font-medium text-gray-400 mb-2">{{ $t('adminPanel.products.newImagesToUpload') }}</h4>
                <div class="flex flex-wrap gap-2">
                  <div v-for="(image, index) in selectedImages" :key="'new-' + index" class="relative">
                    <img :src="getImagePreview(image)" class="w-16 h-16 object-cover rounded border border-gray-600" />
                    <button 
                      @click="removeSelectedImage(index)" 
                      class="absolute top-0 right-0 bg-red-600 text-white px-1 rounded text-xs"
                      title="Remove image"
                    >
                      X
                    </button>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        <button @click="saveProduct" class="mt-4 bg-gradient-to-r from-purple-600 to-indigo-600 text-white px-4 py-2 rounded w-full hover:from-purple-700 hover:to-indigo-700 transition duration-300">
          {{ isEditing ? $t('adminPanel.products.updateProduct') : $t('adminPanel.products.addProduct') }}
        </button>
      </div>

      <!-- Product List with Images and Details -->
      <div class="w-full">
        <h3 class="text-xl font-semibold mb-3 bg-gradient-to-r from-purple-500 to-indigo-500 bg-clip-text text-transparent">{{ $t('adminPanel.products.yourProducts') }}</h3>
        
        <!-- Search Bar -->
        <div class="mb-4">
          <div class="relative">
            <div class="absolute inset-y-0 left-0 flex items-center pl-3 pointer-events-none">
              <svg xmlns="http://www.w3.org/2000/svg" class="h-5 w-5 text-gray-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
              </svg>
            </div>
            <input 
              v-model="searchTerm" 
              type="text" 
              class="bg-gray-700 border border-gray-600 text-gray-200 text-sm rounded-lg block w-full pl-10 p-2.5 focus:ring-indigo-500 focus:border-indigo-500" 
              :placeholder="$t('adminPanel.products.searchPlaceholder')"
            >
          </div>
        </div>
        
        <!-- Table View of Products with Scrolling -->
        <div v-if="filteredProducts.length" class="bg-gray-800 rounded-lg border border-gray-700 shadow-md overflow-hidden">
          <div class="overflow-x-auto max-h-[600px] custom-scrollbar">
            <table class="min-w-full divide-y divide-gray-700">
              <thead class="bg-gray-900 sticky top-0 z-10">
                <tr>
                  <th scope="col" class="px-3 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{{ $t('adminPanel.products.image') }}</th>
                  <th scope="col" class="px-3 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{{ $t('adminPanel.products.product') }}</th>
                  <th scope="col" class="px-3 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{{ $t('adminPanel.products.price') }}</th>
                  <th scope="col" class="px-3 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{{ $t('adminPanel.products.stock') }}</th>
                  <th scope="col" class="px-3 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{{ $t('adminPanel.products.category') }}</th>
                  <th scope="col" class="px-3 py-3 text-left text-xs font-medium text-gray-300 uppercase tracking-wider">{{ $t('adminPanel.products.reference') }}</th>
                  <th scope="col" class="px-3 py-3 text-center text-xs font-medium text-gray-300 uppercase tracking-wider w-24">{{ $t('adminPanel.products.actions') }}</th>
                </tr>
              </thead>
              <tbody class="bg-gray-800 divide-y divide-gray-700">
                <tr v-for="product in filteredProducts" :key="product.id" class="hover:bg-gray-700 transition-colors">
                  <!-- Image -->
                  <td class="px-3 py-2 whitespace-nowrap">
                    <div class="h-12 w-12 rounded overflow-hidden bg-gray-700 flex-shrink-0">
                      <img 
                        v-if="getProductImages(product).length > 0" 
                        :src="getProductImages(product)[0]" 
                        class="h-full w-full object-cover"
                        alt="Product image"
                      />
                      <div v-else class="h-full w-full flex items-center justify-center text-gray-500">
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-6 w-6" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    </div>
                  </td>
                  
                  <!-- Product Name/Description -->
                  <td class="px-3 py-2">
                    <div class="flex flex-col">
                      <div class="text-sm font-medium text-gray-100">{{ product.name }}</div>
                      <div class="text-xs text-gray-400 truncate max-w-[180px]">{{ product.description }}</div>
                      <div v-if="product.discount" class="text-xs text-indigo-400 font-medium">
                        {{ product.discount }}% discount
                      </div>
                    </div>
                  </td>
                  
                  <!-- Price -->
                  <td class="px-3 py-2 whitespace-nowrap">
                    <div class="text-sm font-bold text-indigo-300">{{ product.price }} TND</div>
                  </td>
                  
                  <!-- Stock -->
                  <td class="px-3 py-2 whitespace-nowrap">
                    <span class="text-sm text-gray-200">{{ product.stockQuantity }}</span>
                  </td>
                  
                  <!-- Category -->
                  <td class="px-3 py-2 whitespace-nowrap">
                    <span class="text-sm text-gray-200">
                      {{ categories.find(c => c.id === product.categoryId)?.name || "None" }}
                    </span>
                  </td>
                  
                  <!-- Reference -->
                  <td class="px-3 py-2 whitespace-nowrap">
                    <span class="text-sm text-gray-400">
                      {{ product.reference && product.reference.startsWith('REF-') ? product.reference : (product.reference ? `REF-${product.reference}` : 'Auto') }}
                    </span>
                  </td>
                  
                  <!-- Actions -->
                  <td class="px-3 py-2 whitespace-nowrap text-center">
                    <div class="flex items-center justify-center space-x-2">
                      <button 
                        @click="editProduct(product)" 
                        class="bg-indigo-600 text-white p-1.5 rounded hover:bg-indigo-700 transition-colors"
                        :title="$t('adminPanel.products.editProduct')"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z" />
                        </svg>
                      </button>
                      <button 
                        @click="deleteProduct(product.id)" 
                        class="bg-red-600 text-white p-1.5 rounded hover:bg-red-700 transition-colors"
                        :title="$t('common.delete')"
                      >
                        <svg xmlns="http://www.w3.org/2000/svg" class="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path stroke-linecap="round" stroke-linejoin="round" stroke-width="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16" />
                        </svg>
                      </button>
                    </div>
                  </td>
                </tr>
              </tbody>
            </table>
          </div>
        </div>

        <div v-else class="bg-gray-700 p-6 rounded-lg border border-gray-600 text-center">
          <svg xmlns="http://www.w3.org/2000/svg" class="h-12 w-12 mx-auto text-gray-500 mb-3" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path stroke-linecap="round" stroke-linejoin="round" stroke-width="1.5" d="M20 7l-8-4-8 4m16 0l-8 4m8-4v10l-8 4m0-10L4 7m8 4v10M4 7v10l8 4" />
          </svg>
          <p class="text-gray-300 text-base font-semibold">
            {{ products.length ? $t('adminPanel.products.noMatchingProducts') : $t('adminPanel.products.noProducts') }}
          </p>
          <p class="text-gray-400 mt-1">
            {{ products.length ? $t('adminPanel.products.adjustSearch') : $t('adminPanel.products.addFirstProduct') }}
          </p>
          <button 
            v-if="searchTerm && products.length" 
            @click="searchTerm = ''" 
            class="mt-3 bg-indigo-600 text-white px-4 py-2 rounded hover:bg-indigo-700 transition-colors"
          >
            {{ $t('adminPanel.products.clearSearch') }}
          </button>
        </div>
      </div>
    </div>
  </div>
</AdminLayout>
</template>

<style scoped>
.custom-scrollbar {
  scrollbar-width: thin;
  scrollbar-color: #4b5563 #1f2937;
}

.custom-scrollbar::-webkit-scrollbar {
  width: 6px;
  height: 6px;
}

.custom-scrollbar::-webkit-scrollbar-track {
  background: #1f2937;
}

.custom-scrollbar::-webkit-scrollbar-thumb {
  background-color: #4b5563;
  border-radius: 3px;
}

/* Apply hover state to scrollbar thumb */
.custom-scrollbar::-webkit-scrollbar-thumb:hover {
  background-color: #6b7280;
}
</style>
