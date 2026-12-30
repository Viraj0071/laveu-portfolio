window.PROJECTS_DATA = [
  {
    id: 'lychee-bots',
    title: 'LycheeBots',
    category: 'mod',
    categoryLabel: 'Fabric & Paper',
    version: 'v1.0.8 · MC 1.21.11',
    featured: true,
    summary:
      'Server-side AI fake player engine built for both Fabric 1.21.11 and Paper 1.20+. Supports group PvP, practice sparring, guard, follow, mining, and AFK behaviors.',
    tags: ['Java 21', 'Fabric API', 'Paper API', 'Combat AI'],
    command: '/bot <spawn|mode|pvp|guard|follow|mine|remove>',
    highlights: [
      'Shipped across both Fabric 1.21.11 (mod v1.0.8) and Paper 1.20+ (plugin v1.0.0) from parallel architecture.',
      'Modular behavior states for group PvP drills, practice fights, area guarding, player following, and mining tasks.',
      'Admin-gated permission tree (lycheebots.admin) with clean alias routing (/lycheebot, /lb).'
    ]
  },
  {
    id: 'auto-server-maker',
    title: 'AutoServerMaker',
    category: 'plugin',
    categoryLabel: 'Paper Plugin',
    version: 'v1.0.0 · MC 1.21',
    featured: false,
    summary:
      'Zero-setup Paper plugin that creates, boots, transfers players into, and manages isolated local child Minecraft servers straight from in-game commands.',
    tags: ['Paper 1.21', 'Process Mgmt', 'Permissions'],
    command: '/autoserver <create|join|list|start|stop|delete|console|logs|info>',
    highlights: [
      'One command spins up a full playable child server and handles player transfers.',
      'Live console command forwarding and log inspection without leaving Minecraft.',
      'Fine-grained per-player creation limits and OP override nodes (autoserver.bypass.limit).'
    ]
  },
  {
    id: 'lychee-hotload',
    title: 'LycheeHotLoad',
    category: 'mod',
    categoryLabel: 'Fabric Mod',
    version: 'v1.0.0 · MC 1.21.11',
    featured: false,
    summary:
      'Runtime addon loader that hot-loads, unloads, and reloads compatible JARs from mods/hotload/ without restarting the Minecraft server or client.',
    tags: ['Java 21', 'ClassLoaders', 'Fabric API'],
    command: 'mods/hotload/*.jar -> hot reload at runtime',
    highlights: [
      'Cuts plugin/addon iteration loops by swapping JARs live while keeping the world online.',
      'Built for Fabric Loader >=0.16.0 targeting Minecraft 1.21.11 on Java 21.',
      'Clean lifecycle isolation for safe unload and reload cycles.'
    ]
  },
  {
    id: 'body-parts',
    title: 'BodyParts',
    category: 'mod',
    categoryLabel: 'Fabric & Paper',
    version: 'v1.0.0 · MC 1.21.11',
    featured: true,
    summary:
      'Eliminating players drops their limbs and organs, hides them from the live player model via client Mixins, and drops their head so teammates can place it to revive them.',
    tags: ['Mixins', 'Fabric 1.21.11', 'Paper 1.20+', 'Rendering'],
    command: '/bodyparts <status|restore|give>',
    highlights: [
      'Custom client-side Mixin renderer removes dropped limbs directly from the player model.',
      'Placeable head revival mechanic designed for SMPs, events, and creator challenges.',
      'Includes a server-side Paper plugin port with status tracking, restores, and admin item gives.'
    ]
  },
  {
    id: 'lychee-client',
    title: 'Lychee Client',
    category: 'client',
    categoryLabel: 'Desktop & Android',
    version: 'v1.3.2',
    featured: true,
    summary:
      'Custom Minecraft launcher and client built on Electron with an OTA updater, automatic mod optimizer, Discord Rich Presence, plus a companion Android Pojav/LWJGL port.',
    tags: ['Electron', 'Node.js', 'OTA Updates', 'Android'],
    command: 'electron-builder --win | Pojav/LWJGL Android build',
    highlights: [
      'Custom launcher engine handling version profiles, mod optimization, and seamless OTA patches.',
      'Integrated Discord RPC for live activity status while in-game.',
      'Mobile companion edition built with custom touch controls and Fabric/Forge support.'
    ]
  },
  {
    id: 'mctiers-bot',
    title: 'MCTiers Discord Bot',
    category: 'bot',
    categoryLabel: 'Discord Bot',
    version: 'v1.0.0 · discord.js 14',
    featured: false,
    summary:
      'Complete PvP tier-testing Discord bot with automated queues, test tickets, generated result cards, rank role sync, player profiles, and leaderboards.',
    tags: ['discord.js 14', 'Node.js', 'Slash Commands'],
    command: 'node deploy-commands.js && node index.js',
    highlights: [
      'End-to-end tester workflow: join queue, open ticket, log result, assign tier role automatically.',
      'Persistent profiles and leaderboard ranking built specifically for competitive Minecraft PvP.',
      'Includes automated test suite (tests/run-tests.js) and clean slash-command deployment.'
    ]
  },
  {
    id: 'color-roulette',
    title: 'Color Roulette',
    category: 'mod',
    categoryLabel: 'Fabric Mod',
    version: 'v1.0.0 · MC 1.21.11',
    featured: false,
    summary:
      'Challenge mod where a random color triggers every 15 seconds. Players get 8 seconds to reach a matching block before the rest of the chunk drops away.',
    tags: ['Fabric API', 'HUD Sync', 'Events'],
    command: '15s cycle · 8s countdown · chunk wipe',
    highlights: [
      'Synchronized server tick timer and client HUD alert for instant readability mid-fight.',
      'Built for fast-paced YouTube challenges, minigame streams, and SMP events.',
      'Zero bloat: cleanly split main and client entrypoints on Java 21.'
    ]
  },
  {
    id: 'keybind-roulette',
    title: 'Keybind Roulette',
    category: 'mod',
    categoryLabel: 'Client Mod',
    version: 'v1.0.0 · MC 1.21.11',
    featured: false,
    summary:
      'Client-side Mixin challenge mod that forces players every 20 seconds to pick between two random Minecraft keybinds to disable permanently.',
    tags: ['Client Mixin', 'Java 21', 'UI Overlay'],
    command: '20s decision prompt · permanent lockout',
    highlights: [
      'Direct input interception via Mixins so disabled binds stay reliably locked out.',
      'High-stakes two-choice UI keeps gameplay tense without cluttering the viewport.',
      'Lightweight client-only footprint compatible with standard Fabric setups.'
    ]
  },
  {
    id: 'store-delivery-bridge',
    title: 'Automated Store Delivery',
    category: 'plugin',
    categoryLabel: 'Plugin + API',
    version: 'v1.1.0',
    featured: false,
    summary:
      'Full-stack payment verification API paired with both Paper and Fabric delivery bridges to fulfill verified store orders inside Minecraft automatically.',
    tags: ['Node.js', 'Paper Plugin', 'Fabric Mod', 'HTTP Sync'],
    command: '/lycheestore <status|sync|reload>',
    highlights: [
      'Server-to-game polling and verification flow eliminates manual rank/item fulfillment.',
      'Container-ready Node.js backend (Dockerfile included) with admin sync/reload commands.',
      'Built to support both Paper 1.20+ networks and Fabric 1.21.11 servers.'
    ]
  },
  {
    id: 'rcon-discord-bot',
    title: 'RCON Admin Bot',
    category: 'bot',
    categoryLabel: 'Discord Bot',
    version: 'v1.0.0 · discord.js 14',
    featured: false,
    summary:
      'Direct Discord-to-Minecraft administration bridge using rcon-client to dispatch server commands and monitor status cleanly from Discord.',
    tags: ['discord.js 14', 'RCON', 'Node.js'],
    command: 'Discord slash command -> live RCON dispatch',
    highlights: [
      'Environment-isolated credentials (.env) for safe staff command execution.',
      'Real-time RCON integration with zero in-game plugin overhead.',
      'Deploy-ready script setup for Discloud or any Node.js host.'
    ]
  },
  {
    id: 'crosspost-studio',
    title: 'Crosspost Studio',
    category: 'bot',
    categoryLabel: 'Web App',
    version: 'v1.0.0 · Express',
    featured: false,
    summary:
      'Upload-once creator web app built with Express and Google APIs that automates publishing Minecraft shorts and videos to YouTube and Instagram.',
    tags: ['Node.js', 'Express', 'YouTube API', 'Multer'],
    command: 'npm start -> web upload dashboard',
    highlights: [
      'Single upload pipeline cuts repetitive publishing across short-form platforms.',
      'Session-protected OAuth integration powered by googleapis.',
      'Ships cleanly on Node.js hosts with zero external database required.'
    ]
  },
  {
    id: 'deluxemenus-guis',
    title: 'DeluxeMenus GUI Suite',
    category: 'plugin',
    categoryLabel: 'Server Configs',
    version: 'YAML · Survival',
    featured: false,
    summary:
      'Clean, production-ready DeluxeMenus YAML inventory architectures covering server navigation, shop/rank menus, rewards, and survival utility flows.',
    tags: ['DeluxeMenus', 'YAML', 'UI/UX', 'Economy'],
    command: 'gui_menus/ · config_gui_menus_CLEAN.yml',
    highlights: [
      'Locked, cleanly structured menu configs engineered for fast server-side reloads.',
      'Consistent lore formatting, permission checks, and action chaining.',
      'Paired with Survival scoreboard, tablist, and spawn command workflows.'
    ]
  }
];
