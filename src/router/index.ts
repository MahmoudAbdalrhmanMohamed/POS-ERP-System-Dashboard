import {
  createRouter,
  createWebHistory,
  type RouteRecordRaw,
} from "vue-router";

// import { useI18n } from "vue-i18n";

const routes: Array<RouteRecordRaw> = [
  {
    path: "/",
    redirect: "/dashboard",
    component: () => import("@/layouts/default-layout/DefaultLayout.vue"),
    meta: {
      middleware: "auth",
    },
    children: [
      {
        path: "/dashboard",
        name: "dashboard",
        component: () => import("@/views/Dashboard.vue"),
        meta: {
          pageTitle: "Dashboard",
          breadcrumbs: ["Dashboards"],
        },
      },
      {
        path: "/apps/reports/:id",
        name: "apps-reports-one",
        component: () => import("@/views/apps/report/ReportOne.vue"),
        meta: {
          pageTitle: "reports",
          breadcrumbs: ["Apps", "reports", "one"],
        },
      },
      {
        path: "/apps/reports",
        name: "apps-reports",
        component: () => import("@/views/apps/report/ReportsComponent.vue"),
        meta: {
          pageTitle: "reports",
          breadcrumbs: ["Apps", "reports"],
        },
      },
      {
        path: "/apps/admins/addAdmins",
        name: "apps-admins-add",
        component: () => import("@/views/apps/admins/addAdmin.vue"),
        meta: {
          pageTitle: "addAdmins",
          breadcrumbs: ["Apps", "Admins", "Add Admins"],
        },
      },
      {
        path: "/apps/admins/all",
        name: "apps-admins-all",
        component: () => import("@/views/apps/admins/AdminsComponent.vue"),
        meta: {
          pageTitle: "Admins",
          breadcrumbs: ["Apps", "Admins"],
        },
      },
      {
        path: "/apps/roles/all",
        name: "apps-roles-all",
        component: () => import("@/views/apps/admins/RolesComponent.vue"),
        meta: {
          pageTitle: "Roles",
          breadcrumbs: ["Apps", "Admins"],
        },
      },
      {
        path: "/apps/admins/addRole",
        name: "apps-admins-addRole",
        component: () => import("@/views/apps/admins/AddRole.vue"),
        meta: {
          pageTitle: "addRole",
          breadcrumbs: ["Apps", "Admins", "Add Role"],
        },
      },
      {
        path: "/apps/admins/updateRole/:updateRole",
        name: "apps-admins-updateRole",
        component: () => import("@/views/apps/admins/UpdateRole.vue"),
        meta: {
          pageTitle: "updateRole",
          breadcrumbs: ["Apps", "Admins", "Update Role"],
        },
      },
      {
        path: "/apps/admins/updateName",
        name: "apps-admins-updateName",
        component: () => import("@/views/apps/admins/UpdateName.vue"),
        meta: {
          pageTitle: "updateName",
          breadcrumbs: ["Apps", "Admins", "Update Name"],
        },
      },
      {
        path: "/apps/admins/updatePassword/:id",
        name: "apps-admins-updatePassword",
        component: () => import("@/views/apps/admins/UpdatePasword.vue"),
        meta: {
          pageTitle: "updatePassword",
          breadcrumbs: ["Apps", "Admins", "Update Password"],
        },
      },
      {
        path: "/apps/admins/updateImage",
        name: "apps-admins-updateImage",
        component: () => import("@/views/apps/admins/UpdateImage.vue"),
        meta: {
          pageTitle: "updateImage",
          breadcrumbs: ["Apps", "Admins", "Update Image"],
        },
      },
      {
        path: "/apps/admins/updateAdmins/:updateAdmin",
        name: "apps-admins",
        component: () => import("@/views/apps/admins/UpdateAdmin.vue"),
        meta: {
          pageTitle: "updateAdmin",
          breadcrumbs: ["Apps", "Admins", "Update Admins"],
        },
      },
      {
        path: "/apps/website/settings",
        name: "apps-website-settings",
        component: () => import("@/views/apps/website/websiteSettings.vue"),
        meta: {
          pageTitle: "settings",
          breadcrumbs: ["Apps", "website", "settings"],
        },
      },

      {
        path: "/apps/items/addItem",
        name: "apps-items-add",
        component: () => import("@/views/apps/publishers/addPublisher.vue"),
        meta: {
          pageTitle: "addItem",
          breadcrumbs: ["Apps", "items", "addItem"],
        },
      },
      {
        path: "/apps/items/updateItem/:updatePublisher",
        name: "apps-items-updatePublisher",
        component: () => import("@/views/apps/publishers/UpdatePublisher.vue"),
        meta: {
          pageTitle: "updateItem",
          breadcrumbs: ["Apps", "items", "updateItem"],
        },
      },
      {
        path: "/apps/items/all",
        name: "apps-items-all",
        component: () =>
          import("@/views/apps/publishers/PublishersComponent.vue"),
        meta: {
          pageTitle: "items",
          breadcrumbs: ["Apps", "items"],
        },
      },
      {
        path: "/apps/items/one/:id",
        name: "apps-items-one",
        component: () => import("@/views/apps/publishers/ReportOne.vue"),
        meta: {
          pageTitle: "items",
          breadcrumbs: ["Apps", "items", "one"],
        },
      },
      {
        path: "/apps/items/one/print/:id",
        name: "apps-items-one-print",
        component: () => import("@/views/apps/publishers/showOne.vue"),
        meta: {
          pageTitle: "items",
          breadcrumbs: ["Apps", "items", "one", "print"],
        },
      },

      {
        path: "/apps/Artists/updateArtist/:updateArtist",
        name: "apps-Artists-updateArtist",
        component: () => import("@/views/apps/artists/UpdateArtist.vue"),
        meta: {
          pageTitle: "UpdateArtist",
          breadcrumbs: ["Apps", "Artists", "Update Artist"],
        },
      },
      {
        path: "/apps/Categories/addCategory",
        name: "apps-artists-add",
        component: () => import("@/views/apps/artists/addArtist.vue"),
        meta: {
          pageTitle: "addCategory",
          breadcrumbs: ["Apps", "Categories", "addCategory"],
        },
      },
      {
        path: "/apps/Categories/all",
        name: "apps-artists-all",
        component: () => import("@/views/apps/artists/ArtistsComponent.vue"),
        meta: {
          pageTitle: "Categories",
          breadcrumbs: ["Apps", "Categories"],
        },
      },

      {
        path: "/apps/products/addProduct",
        name: "apps-products-add",
        component: () => import("@/views/apps/writers/addWriter.vue"),
        meta: {
          pageTitle: "addProduct",
          breadcrumbs: ["Apps", "products", "addProduct"],
        },
      },
      {
        path: "/apps/products/updateProduct/:updateWriter",
        name: "apps-products-updateProduct",
        component: () => import("@/views/apps/writers/UpdateWriter.vue"),
        meta: {
          pageTitle: "updateProduct",
          breadcrumbs: ["Apps", "products", "updateProduct"],
        },
      },
      {
        path: "/apps/products/all",
        name: "apps-products-all",
        component: () => import("@/views/apps/writers/WritersComponent.vue"),
        meta: {
          pageTitle: "products",
          breadcrumbs: ["Apps", "products"],
        },
      },

      {
        path: "/apps/suppliers/addSupplier",
        name: "apps-suppliers-addSupplier",
        component: () => import("@/views/apps/genres/addGenre.vue"),
        meta: {
          pageTitle: "addSupplier",
          breadcrumbs: ["Apps", "suppliers", "addSupplier"],
        },
      },
      {
        path: "/apps/suppliers/updateSupplier/:updateGenre",
        name: "apps-suppliers-updateSupplier",
        component: () => import("@/views/apps/genres/UpdateGenre.vue"),
        meta: {
          pageTitle: "updateSupplier",
          breadcrumbs: ["Apps", "suppliers", "updateSupplier"],
        },
      },
      {
        path: "/apps/suppliers/all",
        name: "apps-suppliers-all",
        component: () => import("@/views/apps/genres/GenresComponent.vue"),
        meta: {
          pageTitle: "suppliers",
          breadcrumbs: ["Apps", "suppliers"],
        },
      },

      {
        path: "/apps/expensses/addExpensse",
        name: "apps-expensses-addExpensse",
        component: () => import("@/views/apps/Expenses/addExpenses.vue"),
        meta: {
          pageTitle: "addExpensse",
          breadcrumbs: ["Apps", "expensses", "addExpensse"],
        },
      },
      {
        path: "/apps/expensses/updateExpensse/:id",
        name: "apps-expensses-updateExpensse",
        component: () => import("@/views/apps/Expenses/UpdateExpensse.vue"),
        meta: {
          pageTitle: "updateExpensse",
          breadcrumbs: ["Apps", "expensses", "updateExpensse"],
        },
      },
      {
        path: "/apps/expensses/all",
        name: "apps-expensses-all",
        component: () => import("@/views/apps/Expenses/ExpenssesComponent.vue"),
        meta: {
          pageTitle: "expensses",
          breadcrumbs: ["Apps", "expensses"],
        },
      },
      {
        path: "/apps/clients/all",
        name: "apps-clients-all",
        component: () => import("@/views/apps/clients/ClientsComponent.vue"),
        meta: {
          pageTitle: "clients",
          breadcrumbs: ["Apps", "clients"],
        },
      },
      {
        path: "/apps/clients/all/with",
        name: "apps-clients-all/with",
        component: () =>
          import("@/views/apps/clients/ClientsComponentWith.vue"),
        meta: {
          pageTitle: "clients",
          breadcrumbs: ["Apps", "clients", "with"],
        },
      },
      {
        path: "/apps/clients/updateClient/:updateClient",
        name: "apps-clients-updateClient",
        component: () => import("../views/apps/clients/UpdateClient.vue"),
        meta: {
          pageTitle: "clients",
          breadcrumbs: ["Apps", "clients", "updateClient"],
        },
      },
      {
        path: "/apps/clients/addClient",
        name: "apps-clients-addClient",
        component: () => import("../views/apps/clients/addClient.vue"),
        meta: {
          pageTitle: "clients",
          breadcrumbs: ["Apps", "clients", "addClient"],
        },
      },
      {
        path: "/apps/payments/all",
        name: "apps-payments-all",
        component: () => import("@/views/apps/payment/show.vue"),
        meta: {
          pageTitle: "payments",
          breadcrumbs: ["Apps", "payments"],
        },
      },
      {
        path: "/apps/payments/add",
        name: "apps-payments-add",
        component: () => import("@/views/apps/payment/add.vue"),
        meta: {
          pageTitle: "payments",
          breadcrumbs: ["Apps", "payments", "add"],
        },
      },
      {
        path: "/apps/payments/update/:id",
        name: "apps-payments-update",
        component: () => import("@/views/apps/payment/update.vue"),
        meta: {
          pageTitle: "payments",
          breadcrumbs: ["Apps", "payments", "update"],
        },
      },

      {
        path: "/apps/stock/all",
        name: "apps-stock-all",
        component: () => import("@/views/apps/StockEntries/show.vue"),
        meta: {
          pageTitle: "stock",
          breadcrumbs: ["Apps", "stock"],
        },
      },
      {
        path: "/apps/stock/add",
        name: "apps-stock-add",
        component: () => import("@/views/apps/StockEntries/add.vue"),
        meta: {
          pageTitle: "stock",
          breadcrumbs: ["Apps", "stock", "add"],
        },
      },
      {
        path: "/apps/stock/update/:id",
        name: "apps-stock-update",
        component: () => import("@/views/apps/StockEntries/update.vue"),
        meta: {
          pageTitle: "stock",
          breadcrumbs: ["Apps", "stock", "update"],
        },
      },

      {
        path: "/users/userUp/:id",
        name: "users-user-userUp",
        component: () => import("@/views/apps/users/userUp.vue"),
        meta: {
          pageTitle: "User",
          breadcrumbs: ["Users", "User"],
        },
      },
      {
        path: "/users/:id",
        name: "users-user",
        component: () => import("@/views/apps/users/user.vue"),
        meta: {
          pageTitle: "User",
          breadcrumbs: ["Users", "User"],
        },
      },
      {
        path: "/apps/users/user/:user",
        name: "apps-users-user",
        component: () => import("@/views/apps/users/ComicsUser.vue"),
        meta: {
          pageTitle: "User",
          breadcrumbs: ["Apps", "Users", "User"],
        },
      },
      {
        path: "/apps/users/userNormal/:user",
        name: "apps-users-userNormal",
        component: () => import("@/views/apps/users/ComicsUserWithout.vue"),
        meta: {
          pageTitle: "User",
          breadcrumbs: ["Apps", "Users", "User"],
        },
      },
      {
        path: "/apps/users",
        name: "apps-users",
        component: () => import("@/views/apps/users/ComicsUsers.vue"),
        meta: {
          pageTitle: "Users",
          breadcrumbs: ["Apps", "Users"],
        },
      },
    ],
  },
  {
    path: "/",
    component: () => import("@/layouts/AuthLayout.vue"),
    children: [
      {
        path: "/sign-in",
        name: "sign-in",
        component: () =>
          import("@/views/crafted/authentication/basic-flow/SignIn.vue"),
        meta: {
          pageTitle: "Sign In",
        },
      },
      {
        path: "/sign-up",
        name: "sign-up",
        component: () =>
          import("@/views/crafted/authentication/basic-flow/SignUp.vue"),
        meta: {
          pageTitle: "Sign Up",
        },
      },
      {
        path: "/password-reset",
        name: "password-reset",
        component: () =>
          import("@/views/crafted/authentication/basic-flow/PasswordReset.vue"),
        meta: {
          pageTitle: "Password reset",
        },
      },
    ],
  },
  {
    path: "/",
    component: () => import("@/layouts/SystemLayout.vue"),
    children: [
      {
        // the 404 route, when none of the above matches
        path: "/404",
        name: "404",
        component: () => import("@/views/crafted/authentication/Error404.vue"),
        meta: {
          pageTitle: "Error 404",
        },
      },
      {
        path: "/500",
        name: "500",
        component: () => import("@/views/crafted/authentication/Error500.vue"),
        meta: {
          pageTitle: "Error 500",
        },
      },
    ],
  },
  {
    path: "/:pathMatch(.*)*",
    redirect: "/404",
  },
];

const router = createRouter({
  history: createWebHistory(import.meta.env.BASE_URL),
  routes,
  scrollBehavior(to) {
    if (to.hash) {
      return {
        el: to.hash,
        top: 80,
        behavior: "smooth",
      };
    } else {
      return {
        top: 0,
        left: 0,
        behavior: "smooth",
      };
    }
  },
});

router.beforeEach((to, from, next) => {
  document.title = `${to.meta.pageTitle} - ${import.meta.env.VITE_APP_NAME}`;

  const token = localStorage.getItem("authToken");
  const role = localStorage.getItem("role");

  const restrictedRoutes = new Set([
    "apps-admins-add",
    "apps-admins-all",
    "apps-roles-all",
    "apps-admins-addRole",
    "apps-admins-updateRole",
    "apps-reports-one",
    "apps-reports",
    "apps-admins-updateName",
    "apps-admins-updatePassword",
    "apps-admins-updateImage",
    "apps-admins",
    "apps-artists-add",
    "apps-website-settings",
    "apps-artists-all",
    "apps-clients-all/with",
    "apps-payments-all",
    "apps-payments-add",
    "apps-payments-update",
  ]);

  if (token) {
    // Prevent authenticated users from visiting the sign-in page
    if (to.name === "sign-in") {
      return next({ name: "dashboard" });
    }

    // Ensure to.name is a valid string before checking against the set
    if (
      to.name &&
      restrictedRoutes.has(to.name.toString()) &&
      role !== "superadmin"
    ) {
      return next({ name: "dashboard" });
    }

    return next(); // Proceed if no restrictions apply
  } else {
    // Avoid redirecting to sign-in if already there
    if (to.name === "sign-in") {
      return next();
    }
    return next({ name: "sign-in" }); // Redirect to sign-in for other routes
  }
});

export default router;
