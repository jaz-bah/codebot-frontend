/**
 * App-level route constants. Import ROUTES instead of hardcoding
 * href strings so route changes happen in one place.
 */
export const ROUTES = {
  home: "/",
  auth: {
    signIn: "/auth/sign-in",
    signUp: "/auth/sign-up",
    forgotPassword: "/auth/forgot-password",
    resetPassword: "/auth/reset-password",
    verifyEmail: "/auth/verify-email",
  },
  devTools: {
    root: "/dev-tools",
    // Text utilities
    textTransform: "/dev-tools/text-transform",
    textCompare: "/dev-tools/text-compare",
    urlEncoder: "/dev-tools/url-encoder",
    htmlEntities: "/dev-tools/html-entities",
    regexTester: "/dev-tools/regex-tester",
    loremIpsum: "/dev-tools/lorem-ipsum",
    // CSS generators
    boxShadow: "/dev-tools/box-shadow",
    gradient: "/dev-tools/gradient",
    flexbox: "/dev-tools/flexbox",
    cssGrid: "/dev-tools/css-grid",
    borderRadius: "/dev-tools/border-radius",
    clipPath: "/dev-tools/clip-path",
    cssTransform: "/dev-tools/css-transform",
    // Color utilities
    colorPalette: "/dev-tools/color-palette",
    colorConverter: "/dev-tools/color-converter",
    // Code utilities
    jsonFormatter: "/dev-tools/json-formatter",
    codeFormatter: "/dev-tools/code-formatter",
    svgOptimizer: "/dev-tools/svg-optimizer",
    htmlToJsx: "/dev-tools/html-to-jsx",
    jwtDecoder: "/dev-tools/jwt-decoder",
    sqlFormatter: "/dev-tools/sql-formatter",
    // Data utilities
    timestamp: "/dev-tools/timestamp",
    uuid: "/dev-tools/uuid",
    cssUnits: "/dev-tools/css-units",
    cronBuilder: "/dev-tools/cron-builder",
  },
  dashboard: {
    root: "/dashboard",
    note: "/dashboard/note",
    artboard: "/dashboard/artboard",
    todo: "/dashboard/todo",
    database: "/dashboard/database",
    experts: "/dashboard/experts",
    files: "/dashboard/files",
    components: "/dashboard/components",
    presets: "/dashboard/presets",
    profile: "/dashboard/profile",
    settings: "/dashboard/settings",
    storage: "/dashboard/storage",
    tools: "/dashboard/tools",
    extensions: "/dashboard/extensions",
    ideSnippet: "/dashboard/ide-snippet",
    commands: {
      root: "/dashboard/commands",
      github: "/dashboard/commands/github",
      linux: "/dashboard/commands/linux",
      vps: "/dashboard/commands/vps",
      server: "/dashboard/commands/server",
      nextjs: "/dashboard/commands/nextjs",
      nodejs: "/dashboard/commands/nodejs",
      shopify: "/dashboard/commands/shopify",
    },
    mvc: {
      root: "/dashboard/mvc",
      nextjs: "/dashboard/mvc/nextjs",
      remixjs: "/dashboard/mvc/remixjs",
      nestjs: "/dashboard/mvc/nestjs",
      expressjs: "/dashboard/mvc/expressjs",
      wxt: "/dashboard/mvc/wxt",
      reactNative: "/dashboard/mvc/react-native",
    },
  },
} as const;
