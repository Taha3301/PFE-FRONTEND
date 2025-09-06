import { createRouter, createWebHistory } from 'vue-router';
import type { RouteRecordRaw } from 'vue-router'; // ✅ Use type-only import
import Signup from "@/views/auth/Signup.vue";
import Login from "@/views/auth/Login.vue";
import ForgotPassword from "@/views/auth/ForgotPassword.vue";
import ResetPassword from "@/views/auth/ResetPassword.vue";
import NotFound from "@/views/NotFound.vue";
import Dashboard from "@/views/admin/Dashboard.vue";
import User from "@/views/admin/User.vue";
import Enterprises from "@/views/admin/Enterprises.vue";
import AdminManagement from "@/views/admin/AdminManagement.vue";
import AdvertisementManagement from "@/views/admin/AdvertisementManagement.vue";
import DomainCategoryManagement from "@/views/admin/DomainCategoryManagement.vue";
import Home from "@/views/client/Home.vue";
import Menu from "@/views/client/Menu.vue";
import Wishlist from "@/views/client/Wishlist.vue";
import Panier from "@/views/client/Panier.vue";
import OrderConfirmation from "@/views/client/OrderConfirmation.vue";
import OrderHistory from "@/views/client/OrderHistory.vue";
import Factures from '@/views/client/Factures.vue'
import Payment from '@/views/client/Payment.vue'
import ProductDetails from '@/views/client/ProductDetails.vue'
import Products from '@/views/client/Products.vue'
import About from '@/views/About.vue'
import Contact from '@/views/Contact.vue'
import Settings from '@/views/Settings/Settings.vue'
import ProfileSettings from '@/views/admin/ProfileSettings.vue'
import Unsubscribe from '@/views/Unsubscribe.vue'

// Import support pages
import HelpCenter from "@/views/support/HelpCenter.vue";
import UserGuide from "@/views/support/UserGuide.vue";
import FAQ from "@/views/support/FAQ.vue";

import EntrepriseAdminProducts from "@/views/entreprise/EntrepriseAdminProducts.vue";
import EntrepriseOwnerDashboard from "@/views/entreprise/EntrepriseOwnerDashboard.vue";
import EntrepriseBankTransfers from "@/views/entreprise/EntrepriseBankTransfers.vue";

// Import the quotes components
import ClientDevis from "@/views/client/ClientDevis.vue";
import EntrepriseDevis from "@/views/entreprise/EntrepriseDevis.vue";

// Import our new component for followed enterprises
import FollowedEnterprises from "@/views/client/FollowedEnterprises.vue";

const routes: Array<RouteRecordRaw> = [
  { path: "/", component: Home },
  { path: "/about", component: About },
  { path: "/contact", component: Contact },
  { path: "/ad-request", name: "ad-request", component: () => import('@/views/client/AdRequest.vue') },
  { path: "/login", component: Login,meta: { hideLayout: true }},
  { path: "/signup", component: Signup,meta: { hideLayout: true }},
  { path: "/forgot-password", component: ForgotPassword,meta: { hideLayout: true }},
  { path: "/reset-password", component: ResetPassword,meta: { hideLayout: true }},
  { path: "/help-center", component: HelpCenter, name: "HelpCenter", meta: { title: 'Help Center' } },
  { path: "/user-guide", component: UserGuide, name: "UserGuide", meta: { title: 'User Guide' } },
  { path: "/faq", component: FAQ, name: "FAQ", meta: { title: 'Frequently Asked Questions' } },
  { path: "/dashboard", component: Dashboard, meta: { hideLayout: true, requiresAuth: true, allowedRoles: ['Admin'] } },
  { path: "/wishlist", 
    component: Wishlist,
    meta: { 
      requiresAuth: true,
      allowedRoles: ['Client']
    }
  },
  { path: "/panier", component: Panier },
  { 
    path: "/client/followed-enterprises", 
    name: "followed-enterprises",
    component: FollowedEnterprises,
    meta: { 
      requiresAuth: true,
      allowedRoles: ['Client']
    }
  },
  { 
    path: "/order-confirmation", 
    name: "order-confirmation",
    component: OrderConfirmation,
    meta: { 
      requiresAuth: true,
      allowedRoles: ['Client']
    }
  },
  { 
    path: "/orders", 
    name: "orders",
    component: OrderHistory,
    meta: { 
      requiresAuth: true,
      allowedRoles: ['Client']
    }
  },
  { path: "/products", component: Products },
  { 
    path: "/entreprise/:id", 
    name: "entreprise-details",
    component: () => import('@/views/client/EntrepriseDetails.vue'),
    props: true
  },
  { 
    path: "/entreprise/:id/products", 
    name: "entreprise-products",
    component: () => import('@/views/client/EntrepriseProductListView.vue'),
    props: true
  },
  { path: "/entreprise-admin-products", component: EntrepriseAdminProducts, 
    meta: { hideLayout: true, requiresAuth: true, allowedRoles: ['EntrepriseAdmin'] } },
  { path: "/entreprise-Owner-dashboard", component: EntrepriseOwnerDashboard, 
    meta: { hideLayout: true, requiresAuth: true, allowedRoles: ['EntrepriseAdmin'] } },
  { path: "/entreprise-bank-transfers", component: EntrepriseBankTransfers, 
    meta: { hideLayout: true, requiresAuth: true, allowedRoles: ['EntrepriseAdmin', 'Admin'] } },
  { path: "/user", component: User, meta: { hideLayout: true } },
  { path: "/enterprises", component: Enterprises, meta: { hideLayout: true, requiresAuth: true, allowedRoles: ['Admin'] } },
  { 
    path: "/enterprise-commission", 
    name: "EnterpriseCommissionManager",
    component: () => import('@/views/admin/EntrepriseCommissionManager.vue'),
    meta: { 
      hideLayout: true, 
      requiresAuth: true, 
      allowedRoles: ['Admin'] 
    }
  },
  { 
    path: "/product-commission/:id", 
    name: "ProductCommissionManager",
    component: () => import('@/views/admin/ProductCommissionManager.vue'),
    meta: { 
      hideLayout: true, 
      requiresAuth: true, 
      allowedRoles: ['Admin'] 
    }
  },
  { path: "/advertisement-management", component: AdvertisementManagement, meta: { hideLayout: true, requiresAuth: true, allowedRoles: ['Admin'] } },
  { 
    path: "/admin/ad-requests", 
    name: "AdRequestsManagement",
    component: () => import('@/views/admin/AdRequestsManagement.vue'),
    meta: { 
      hideLayout: true, 
      requiresAuth: true, 
      allowedRoles: ['Admin'] 
    }
  },
  { path: "/domain-category-management", component: DomainCategoryManagement, meta: { hideLayout: true, requiresAuth: true, allowedRoles: ['Admin'] } },
  {
    path: '/invoices',
    component: () => import('@/views/Invoices.vue'), 
    meta: { hideLayout: true } 
  },
  {
    path: '/invoices-admin',
    name: 'InvoicesAdmin',
    component: () => import('@/views/InvoicesAdmin.vue'),
    meta: { 
      requiresAuth: true, 
      layout: 'admin',
      allowedRoles: ['EntrepriseAdmin', 'Admin'],
      hideLayout: true
    }
  },
  {
    path: '/admin-chat',
    name: 'AdminChat',
    component: () => import('@/views/AdminChat.vue'),
    meta: { requiresAuth: true, layout: 'admin', hideLayout: true }
  },
  {
    path: '/profile',
    name: 'ProfileSettings',
    component: ProfileSettings,
    meta: { 
      requiresAuth: true, 
      hideLayout: true,
      allowedRoles: ['EntrepriseAdmin', 'Admin']
    }
  },
  {
    path: '/factures',
    name: 'factures',
    component: Factures,
    meta: { 
      requiresAuth: true,
      allowedRoles: ['Client', 'EntrepriseAdmin', 'Admin']
    }
  },
  {
    path: '/payment',
    name: 'payment',
    component: Payment,
    meta: {
      requiresAuth: true,
      allowedRoles: ['Client']
    }
  },
  { 
    path: "/product/:slug-:id", 
    name: 'product-details',
    component: ProductDetails,
    props: true // This will pass route.params as props to the component
  },
  { path: "/admin-management", component: AdminManagement, meta: { hideLayout: true, requiresAuth: true, allowedRoles: ['Admin'] } },
  {
    path: '/smart-filter',
    name: 'smart-filter',
    component: () => import('@/views/client/SmartFilterProducts.vue'),
    meta: {
      title: 'Smart Filter Products'
    }
  },
  {
    path: '/admin-commission',
    name: 'AdminCommission',
    component: () => import('@/views/AdminCommission.vue'),
    meta: { 
      requiresAuth: true, 
      hideLayout: true,
      allowedRoles: ['Admin']
    }
  },
  { path: "/settings", component: Settings, meta: { hideLayout: false, requiresAuth: true, allowedRoles: ['Client'] } },
  // Catch-all route to handle old query parameter format
  { 
    path: '/products-redirect',
    redirect: to => {
      // Simply redirect to products with the same query params
      return {
        path: '/products',
        query: to.query
      };
    }
  },
  // Add quotes routes
  { 
    path: "/quotes", 
    name: "ClientDevis",
    component: ClientDevis,
    meta: { 
      requiresAuth: true,
      title: 'My Quotes',
      allowedRoles: ['Client']
    }
  },
  { 
    path: "/quotes/:devisId", 
    name: "ClientDevisDetails",
    component: () => import('@/views/client/ClientDevisDetails.vue'),
    meta: { 
      requiresAuth: true,
      title: 'Quote Details',
      allowedRoles: ['Client']
    }
  },
  { 
    path: "/enterprise/quotes", 
    name: "EntrepriseDevis",
    component: EntrepriseDevis,
    meta: { 
      requiresAuth: true,
      title: 'Quotes Management',
      allowedRoles: ['EntrepriseAdmin'],
      hideLayout: true,
      layout: 'admin'
    }
  },
  { 
    path: "/enterprise/quotes/:devisId", 
    name: "EntrepriseDevisDetails",
    component: () => import('@/views/entreprise/EntrepriseDevisDetails.vue'),
    meta: { 
      requiresAuth: true,
      title: 'Quote Details',
      allowedRoles: ['EntrepriseAdmin'],
      hideLayout: true,
      layout: 'admin'
    }
  },
  { 
    path: "/unsubscribe", 
    name: "Unsubscribe",
    component: Unsubscribe,
    meta: { 
      title: 'Unsubscribe from Newsletter'
    }
  },
  // 404 page - Must be the last route
  { path: "/:pathMatch(.*)*", component: NotFound, meta: { hideLayout: false } },
];

const router = createRouter({
  history: createWebHistory(),
  routes,
});
import { useAuthStore } from '@/stores/authStore'

router.beforeEach(async (to, from, next) => {
  const authStore = useAuthStore()
  const apiKey = localStorage.getItem("apiKey")

  // ✅ Fetch user if not already loaded
  if (!authStore.user && apiKey) {
    try {
      await authStore.fetchUserData()
    } catch {
      localStorage.removeItem("apiKey")
      return next('/login')
    }
  }

  // Check if the route requires authentication
  if (to.meta.requiresAuth) {
    // If not authenticated, redirect to login
    if (!apiKey || !authStore.user) {
      return next('/login')
    }

    // Check role-based access for routes with allowedRoles
    if (to.meta.allowedRoles) {
      const allowedRoles = to.meta.allowedRoles as string[]
      if (!allowedRoles.includes(authStore.user.role)) {
        console.log(`User role ${authStore.user.role} not allowed for route ${to.path}. Allowed roles: ${allowedRoles}`)
        // Redirect to root page instead of login page
        return next('/')
      }
    }

    // Special case checks
    // Owner-specific routes
    if ((to.path === '/entreprise-owner-dashboard' || 
        to.path.startsWith('/entreprise-owner')) && 
        !authStore.user.isOwner) {
      return next('/')
    }

    // Enterprise admin/owner routes
    if ((to.path === '/entreprise-admin-products' || 
        to.path.startsWith('/entreprise-admin')) && 
        !(authStore.user.role === 'EntrepriseAdmin' || authStore.user.isOwner)) {
      return next('/')
    }

    // Admin-only routes - comprehensive check for all admin paths
    if ((to.path === '/dashboard' ||
        to.path === '/enterprises' ||
        to.path === '/user' ||
        to.path === '/admin-management' ||
        to.path === '/admin-commission' ||
        to.path === '/domain-category-management' ||
        to.path === '/advertisement-management' ||
        to.path.startsWith('/admin/')) && 
        authStore.user.role !== 'Admin') {
      return next('/')
    }

    // Client-only routes
    if ((to.path === '/payment' ||
        to.path === '/order-confirmation' ||
        to.path === '/orders' ||
        to.path === '/client/followed-enterprises' ||
        to.path === '/quotes' ||
        to.path.startsWith('/quotes/')) && 
        authStore.user.role !== 'Client') {
      return next('/')
    }
    
    // Enterprise quotes specific check
    if ((to.path === '/enterprise/quotes' || 
        to.path.startsWith('/enterprise/quotes/')) && 
        authStore.user.role !== 'EntrepriseAdmin') {
      return next('/')
    }
  }

  // All checks passed, proceed to route
  next()
})


export default router;
