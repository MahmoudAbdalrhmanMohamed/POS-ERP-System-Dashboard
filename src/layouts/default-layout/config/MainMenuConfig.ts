import type { MenuItem } from "@/layouts/default-layout/config/types";

const MainMenuConfig: Array<MenuItem> = [
  {
    pages: [
      {
        heading: "dashboard",
        route: "/dashboard",
        keenthemesIcon: "element-11",
        bootstrapIcon: "bi-app-indicator",
      },
    ],
  },
  {
    pages: [
      {
        heading: "POS (point of sales)",
        route: "/apps/items/addItem",
        keenthemesIcon: "element-12",
        bootstrapIcon: "bi-app-indicator",
      },
    ],
  },
  {
    heading: "apps",
    route: "/apps",
    pages: [
      {
        sectionTitle: "orders",
        route: "/items",
        keenthemesIcon: "technology-3",
        bootstrapIcon: "bi-printer",
        sub: [
          {
            heading: "orders",
            route: "/apps/items/all",
          },
          // {
          //   heading: "POS (point of sales)",
          //   route: "/apps/items/addItem",
          // },
        ],
      },
      {
        sectionTitle: "clients",
        route: "/clients",
        keenthemesIcon: "technology-2",
        bootstrapIcon: "bi-printer",
        sub: [
          {
            heading: "clients",
            route: "/apps/clients/all",
          },
          {
            heading: "addClient",
            route: "/apps/clients/addClient",
          },
        ],
      },

      {
        sectionTitle: "Categories",
        route: "/Categories",
        keenthemesIcon: "abstract-38",
        bootstrapIcon: "bi-printer",
        sub: [
          {
            heading: "Categories",
            route: "/apps/Categories/all",
          },
          {
            heading: "addCategory",
            route: "/apps/Categories/addCategory",
          },
        ],
      },

      {
        sectionTitle: "products",
        route: "/products",
        keenthemesIcon: "chart",
        bootstrapIcon: "bi-printer",
        sub: [
          {
            heading: "products",
            route: "/apps/products/all",
          },
          {
            heading: "addProduct",
            route: "/apps/products/addProduct",
          },
        ],
      },

      {
        sectionTitle: "suppliers",
        route: "/suppliers",
        keenthemesIcon: "graph-up",
        bootstrapIcon: "bi-printer",
        sub: [
          {
            heading: "suppliers",
            route: "/apps/suppliers/all",
          },
          {
            heading: "addSupplier",
            route: "/apps/suppliers/addSupplier",
          },
        ],
      },
    ],
  },

  {
    heading: "in-out",
    route: "/expensses",
    pages: [
      {
        sectionTitle: "expensses",
        route: "/expensses",
        keenthemesIcon: "abstract-30",

        sub: [
          {
            heading: "expensses",
            route: "/apps/expensses/all",
          },
          {
            heading: "addExpensse",
            route: "/apps/expensses/addExpensse",
          },
        ],
      },
      {
        sectionTitle: "stock-entries",
        route: "/stock",
        keenthemesIcon: "abstract-33",

        sub: [
          {
            heading: "stock-entries",
            route: "/apps/stock/all",
          },
          {
            heading: "addStockEntries",
            route: "/apps/stock/add",
          },
        ],
      },
    ],
  },
  {
    heading: "payments",
    route: "/payments",
    pages: [
      {
        sectionTitle: "payments",
        route: "/payments",
        keenthemesIcon: "abstract-30",

        sub: [
          {
            heading: "payments",
            route: "/apps/payments/all",
          },
          {
            heading: "adPayment",
            route: "/apps/payments/add",
          },
        ],
      },

     
      {
        heading: "allowCredits",
        route: "/apps/clients/all/with",
        keenthemesIcon: "abstract-33",
        bootstrapIcon: "abstract-33",
      },
    ],
  },
  {
    heading: "reports",
    route: "/reports",
    pages: [
      {
        sectionTitle: "reports",
        route: "/reports",
        keenthemesIcon: "abstract-28",
        sub: [
          {
            heading: "reports",
            route: "/apps/reports",
          },
        ],
      },
    ],
  },
  {
    heading: "admins",
    route: "/admins",
    pages: [
      {
        sectionTitle: "admins",
        route: "/admins",
        keenthemesIcon: "abstract-16",

        sub: [
          {
            heading: "Admins",
            route: "/apps/admins/all",
          },
          {
            heading: "Roles",
            route: "/apps/roles/all",
          },
          {
            heading: "addAdmins",
            route: "/apps/admins/addAdmins",
          },
          {
            heading: "addRole",
            route: "/apps/admins/addRole",
          },
        ],
      },
    ],
  },
  // {
  //   heading: "settings",
  //   route: "/settings",
  //   pages: [
  //     {
  //       sectionTitle: "settings",
  //       route: "/settings",
  //       keenthemesIcon: "abstract-15",
  //       sub: [
  //         {
  //           heading: "settings",
  //           route: "/apps/website/settings",
  //         },
  //       ],
  //     },
  //   ],
  // },
];

export default MainMenuConfig;
