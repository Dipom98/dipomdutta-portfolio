<?php
/**
 * Dipom Dutta Portfolio — Admin & Data API
 * Runs on Hostinger PHP 8.x. Stores data in ../data/ (protected by .htaccess).
 */

declare(strict_types=1);

$isHttps = (!empty($_SERVER['HTTPS']) && $_SERVER['HTTPS'] !== 'off')
    || (($_SERVER['HTTP_X_FORWARDED_PROTO'] ?? '') === 'https');

session_set_cookie_params([
    'lifetime' => 86400 * 7,
    'path'     => '/',
    'secure'   => $isHttps,
    'httponly' => true,
    'samesite' => 'Lax',
]);
session_start();

header('Content-Type: application/json; charset=utf-8');
header('X-Content-Type-Options: nosniff');

const DATA_DIR        = __DIR__ . '/../data';
const UPLOAD_DIR      = __DIR__ . '/../assets/uploads';
const AUTH_FILE       = DATA_DIR . '/auth.json';
const ARTICLES_FILE   = DATA_DIR . '/articles.json';
const BOOKINGS_FILE   = DATA_DIR . '/bookings.json';
const PRODUCTS_FILE   = DATA_DIR . '/products.json';
const IDEAS_FILE      = DATA_DIR . '/ideas.json';
const FREE_ITEMS_FILE = DATA_DIR . '/free_items.json';
const RATELIMIT_FILE  = DATA_DIR . '/ratelimit.json';

// Default credentials: username "dipom", bcrypt hash only (no plaintext in repo)
const DEFAULT_USERNAME = 'dipom';
const DEFAULT_HASH     = '$2y$12$FXDfk9rzckzGXLwmnX3bmOTJNAyAcHZLJp0gspgP8gIYChby7fltS';

function respond(array $data, int $status = 200): void {
    http_response_code($status);
    echo json_encode($data, JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES);
    exit;
}

function readJsonInput(): array {
    $raw = file_get_contents('php://input');
    if (!$raw) return [];
    $decoded = json_decode($raw, true);
    return is_array($decoded) ? $decoded : [];
}

function ensureStorage(): void {
    if (!is_dir(DATA_DIR)) {
        mkdir(DATA_DIR, 0755, true);
    }

    if (!file_exists(AUTH_FILE)) {
        file_put_contents(AUTH_FILE, json_encode([
            'username'     => DEFAULT_USERNAME,
            'passwordHash' => DEFAULT_HASH,
        ], JSON_PRETTY_PRINT), LOCK_EX);
    }

    if (!file_exists(BOOKINGS_FILE)) {
        file_put_contents(BOOKINGS_FILE, json_encode([], JSON_PRETTY_PRINT), LOCK_EX);
    }

    if (!file_exists(FREE_ITEMS_FILE)) {
        $seedFree = [
            [
                'id'            => 'cine-vani-ott-movie-finder',
                'title'         => 'CineVani: Hindi & South Indian OTT Movie Finder',
                'category'      => 'tool',
                'categoryLabel' => 'Free Tool / App',
                'badge'         => '100% Free Web App',
                'summary'       => 'Discover Hindi original, Hindi-dubbed, and South Indian (Tamil, Telugu, Malayalam, Kannada) movies across Netflix, Amazon Prime Video, JioHotstar, ZEE5, and SonyLIV with IMDb filters and personal watchlists.',
                'downloadUrl'   => 'https://cine-vani.vercel.app',
                'repoUrl'       => 'https://github.com/Dipom98/cine-vani',
                'instructions'  => "1. Click \"Open Live Site\" to launch CineVani in your browser.\n2. Pick your OTT platforms (Netflix & Prime Video are selected by default, plus JioHotstar, ZEE5, SonyLIV, Apple TV, Disney+, MUBI, and more).\n3. Use the South Indian Cinema filter (defaults to Hindi Dubbed Only, or switch to Tamil, Telugu, Malayalam, Kannada, or English audio).\n4. Filter by region (70 supported markets), IMDb rating (6.0+ default or custom slider), genre, and release year.\n5. Create a free account to save movies to your Want to Watch and Already Watched lists.",
                'highlights'    => [
                    'South Indian & Hindi-dubbed movie finder (Tamil, Telugu, Malayalam, Kannada)',
                    'Multi-platform OTT search: Netflix, Prime Video, JioHotstar, ZEE5, SonyLIV',
                    '70-country region selector & IMDb rating filter',
                    'Personal Want to Watch & Already Watched watchlist sync'
                ],
                'updatedAt'     => date('c'),
            ],
            [
                'id'            => 'pdf-size-decreaser',
                'title'         => 'PDF Tool Hub (Compress, Merge & Split)',
                'category'      => 'tool',
                'categoryLabel' => 'Free Tool / App',
                'badge'         => '3-in-1 Free & Private',
                'summary'       => 'All-in-one PDF suite: decrease PDF size (1 MB, 2 MB, 5 MB, 10 MB), merge multiple PDFs, and split pages into separate files right in your browser.',
                'downloadUrl'   => '/pdf-tools',
                'repoUrl'       => '',
                'instructions'  => "1. Click \"Open Tool\" to launch the PDF Tool Hub.\n2. Choose a tab: Decrease Size, Merge PDFs, or Split PDF.\n3. Upload your file(s), choose your target size or page range, and download.\n4. Everything runs 100% locally in your browser with zero server uploads.",
                'highlights'    => [
                    'Decrease PDF size to 1 MB, 2 MB, 5 MB, 10 MB or custom',
                    'Merge multiple PDFs in any order you want',
                    'Split by page range (e.g. 1-3, 5) or every page into a ZIP',
                    '100% private: files never leave your device'
                ],
                'updatedAt'     => date('c'),
            ],
            [
                'id'            => 'yt-shield-youtube-ad-blocker',
                'title'         => 'YT Shield: YouTube Ad Blocker (Chrome Extension)',
                'category'      => 'extension',
                'categoryLabel' => 'Chrome Extension',
                'badge'         => '100% Free & Open Source',
                'summary'       => 'A lightweight, privacy-focused Chrome Manifest V3 extension that blocks YouTube video ads, sponsored feed cards, banner promos, and ad-tracking requests with zero external dependencies.',
                'downloadUrl'   => 'https://github.com/Dipom98/youtube-ad-blocker/releases/latest/download/youtube-ad-blocker.zip',
                'repoUrl'       => 'https://github.com/Dipom98/youtube-ad-blocker',
                'instructions'  => "1. Download the Extension\nClick the \"Download Free (.zip)\" button to get youtube-ad-blocker.zip.\n\n2. Unzip the File\n- macOS: Double-click youtube-ad-blocker.zip to extract it.\n- Windows: Right-click youtube-ad-blocker.zip -> Extract All...\n\n3. Load into Chrome (or Brave / Edge / Arc)\n- Open chrome://extensions (or edge://extensions / brave://extensions).\n- Turn on Developer mode (toggle in the top-right corner).\n- Click \"Load unpacked\" and select the extracted youtube-ad-blocker folder (containing manifest.json).\n- Open or reload YouTube (https://www.youtube.com).\n\nHow to Use:\n- Automatic Protection: Starts blocking ads immediately with zero setup.\n- Toolbar Badge: Pin YT Shield from the puzzle icon to see total ads blocked.\n- Popup Controls: Toggle protection On/Off, view stats, or reset the counter.",
                'highlights'    => [
                    'Blocks pre-roll & mid-roll YouTube video ads',
                    'Hides sponsored feed cards & banner promos',
                    'Works on Chrome, Brave, Edge & Arc (Manifest V3)',
                    'Zero tracking, zero external dependencies'
                ],
                'updatedAt'     => date('c'),
            ],
        ];
        file_put_contents(FREE_ITEMS_FILE, json_encode($seedFree, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
        @file_put_contents(DATA_DIR . '/.seeded_pdf_v1', '1');
        @file_put_contents(DATA_DIR . '/.seeded_pdf_hub_v1', '1');
        @file_put_contents(DATA_DIR . '/.seeded_cinevani_v1', '1');
        @file_put_contents(DATA_DIR . '/.seeded_cinevani_url_v2', '1');
    } else {
        if (!file_exists(DATA_DIR . '/.seeded_pdf_hub_v1')) {
            $existingFree = json_decode((string) file_get_contents(FREE_ITEMS_FILE), true);
            if (is_array($existingFree)) {
                $foundHub = false;
                foreach ($existingFree as &$fi) {
                    if (($fi['id'] ?? '') === 'pdf-size-decreaser') {
                        $fi['title']        = 'PDF Tool Hub (Compress, Merge & Split)';
                        $fi['badge']        = '3-in-1 Free & Private';
                        $fi['summary']      = 'All-in-one PDF suite: decrease PDF size (1 MB, 2 MB, 5 MB, 10 MB), merge multiple PDFs, and split pages into separate files right in your browser.';
                        $fi['downloadUrl']  = '/pdf-tools';
                        $fi['instructions'] = "1. Click \"Open Tool\" to launch the PDF Tool Hub.\n2. Choose a tab: Decrease Size, Merge PDFs, or Split PDF.\n3. Upload your file(s), choose your target size or page range, and download.\n4. Everything runs 100% locally in your browser with zero server uploads.";
                        $fi['highlights']   = [
                            'Decrease PDF size to 1 MB, 2 MB, 5 MB, 10 MB or custom',
                            'Merge multiple PDFs in any order you want',
                            'Split by page range (e.g. 1-3, 5) or every page into a ZIP',
                            '100% private: files never leave your device'
                        ];
                        $fi['updatedAt']    = date('c');
                        $foundHub = true;
                        break;
                    }
                }
                unset($fi);
                if ($foundHub) {
                    file_put_contents(FREE_ITEMS_FILE, json_encode($existingFree, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
                }
            }
            @file_put_contents(DATA_DIR . '/.seeded_pdf_hub_v1', '1');
        }

        if (!file_exists(DATA_DIR . '/.seeded_cinevani_v1')) {
            $existingFree = json_decode((string) file_get_contents(FREE_ITEMS_FILE), true);
            if (is_array($existingFree)) {
                $hasCine = false;
                foreach ($existingFree as $fi) {
                    if (($fi['id'] ?? '') === 'cine-vani-ott-movie-finder') {
                        $hasCine = true;
                        break;
                    }
                }
                if (!$hasCine) {
                    array_unshift($existingFree, [
                        'id'            => 'cine-vani-ott-movie-finder',
                        'title'         => 'CineVani: Hindi & South Indian OTT Movie Finder',
                        'category'      => 'tool',
                        'categoryLabel' => 'Free Tool / App',
                        'badge'         => '100% Free Web App',
                        'summary'       => 'Discover Hindi original, Hindi-dubbed, and South Indian (Tamil, Telugu, Malayalam, Kannada) movies across Netflix, Amazon Prime Video, JioHotstar, ZEE5, and SonyLIV with IMDb filters and personal watchlists.',
                        'downloadUrl'   => 'https://cine-vani.vercel.app',
                        'repoUrl'       => 'https://github.com/Dipom98/cine-vani',
                        'instructions'  => "1. Click \"Open Live Site\" to launch CineVani in your browser.\n2. Pick your OTT platforms (Netflix & Prime Video are selected by default, plus JioHotstar, ZEE5, SonyLIV, Apple TV, Disney+, MUBI, and more).\n3. Use the South Indian Cinema filter (defaults to Hindi Dubbed Only, or switch to Tamil, Telugu, Malayalam, Kannada, or English audio).\n4. Filter by region (70 supported markets), IMDb rating (6.0+ default or custom slider), genre, and release year.\n5. Create a free account to save movies to your Want to Watch and Already Watched lists.",
                        'highlights'    => [
                            'South Indian & Hindi-dubbed movie finder (Tamil, Telugu, Malayalam, Kannada)',
                            'Multi-platform OTT search: Netflix, Prime Video, JioHotstar, ZEE5, SonyLIV',
                            '70-country region selector & IMDb rating filter',
                            'Personal Want to Watch & Already Watched watchlist sync'
                        ],
                        'updatedAt'     => date('c'),
                    ]);
                    file_put_contents(FREE_ITEMS_FILE, json_encode($existingFree, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
                }
            }
            @file_put_contents(DATA_DIR . '/.seeded_cinevani_v1', '1');
        }

        if (!file_exists(DATA_DIR . '/.seeded_cinevani_url_v2')) {
            $existingFree = json_decode((string) file_get_contents(FREE_ITEMS_FILE), true);
            if (is_array($existingFree)) {
                $changedUrl = false;
                foreach ($existingFree as &$fi) {
                    if (($fi['id'] ?? '') === 'cine-vani-ott-movie-finder' && ($fi['downloadUrl'] ?? '') === 'https://hindi-ott-movies.vercel.app') {
                        $fi['downloadUrl'] = 'https://cine-vani.vercel.app';
                        $fi['updatedAt']   = date('c');
                        $changedUrl = true;
                        break;
                    }
                }
                unset($fi);
                if ($changedUrl) {
                    file_put_contents(FREE_ITEMS_FILE, json_encode($existingFree, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
                }
            }
            @file_put_contents(DATA_DIR . '/.seeded_cinevani_url_v2', '1');
        }
    }

    if (!file_exists(IDEAS_FILE)) {
        $seedIdeas = [
            [
                'id'            => 'type-zero-local-voice',
                'title'         => 'Type Zero: Local Voice Dictation & Meeting Note Taker',
                'category'      => 'app',
                'categoryLabel' => 'App / Software',
                'status'        => 'Prototype Built',
                'summary'       => 'A 100% local, privacy-first desktop dictation app with voice cloning and automatic meeting summaries — zero cloud subscriptions.',
                'details'       => "Most dictation and AI meeting apps charge $15-$30/month and upload all your private audio to the cloud.\n\nType Zero runs speech-to-text and voice models locally on your own machine so students, creators, and professionals can dictate notes, clone their voice for quick drafts, and summarize lectures or calls privately.",
                'instructions'  => "1. Download the desktop test build once released in Marketplace.\n2. Press the global hotkey from any app to start dictating.\n3. Open the Meeting Notes tab to record and auto-summarize calls locally.",
                'liveUrl'       => '',
                'allowCopy'     => true,
                'updatedAt'     => date('c'),
            ],
            [
                'id'            => 'malta-student-housing-hub',
                'title'         => 'Malta Student Roommate & Verified Housing Finder',
                'category'      => 'website',
                'categoryLabel' => 'Website / Platform',
                'status'        => 'Open Idea',
                'summary'       => 'A verified student-only platform for incoming international students in Malta to find trustworthy roommates and avoid rental scams.',
                'details'       => "New international students arriving in Malta often struggle with Facebook rental groups, fake listings, and high agency fees.\n\nThis platform would verify student IDs/offer letters, match roommates by college and budget, and list verified shared rooms near campuses.",
                'instructions'  => '',
                'liveUrl'       => '',
                'allowCopy'     => true,
                'updatedAt'     => date('c'),
            ],
            [
                'id'            => 'student-micro-investing-tracker',
                'title'         => 'Student Micro-Investing & Side-Hustle Cashflow Tracker',
                'category'      => 'business',
                'categoryLabel' => 'Business / SaaS',
                'status'        => 'Looking for Collaborators',
                'summary'       => 'A simple mobile-first tracker helping students split part-time income into expenses, emergency funds, SIPs, and side-hustle reinvestment.',
                'details'       => "Most budgeting apps are bloated or built for full-time corporate salaries. Students need a dead-simple tool that tracks irregular part-time shifts, side-hustle earnings, and automatic monthly SIP targets.",
                'instructions'  => '',
                'liveUrl'       => '',
                'allowCopy'     => true,
                'updatedAt'     => date('c'),
            ],
        ];
        file_put_contents(IDEAS_FILE, json_encode($seedIdeas, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
    }

    if (!file_exists(PRODUCTS_FILE)) {
        $seedProducts = [
            [
                'id'            => 'malta-student-guide',
                'title'         => 'Malta Student Survival Guide',
                'category'      => 'course',
                'categoryLabel' => 'Courses & Guides',
                'price'         => '€19',
                'status'        => 'Available',
                'image'         => '',
                'buyUrl'        => '',
                'description'   => 'Step-by-step eBook and checklist covering Malta visa prep, accommodation hunting, budgeting, and first-90-days setup.',
                'highlights'    => ['Visa & Permit Checklist', 'Monthly Malta Budget Sheet', 'Housing & Transport Tips'],
                'updatedAt'     => date('c'),
            ],
            [
                'id'            => 'dipom-talks-investing-kit',
                'title'         => 'DIPOM Talks: Beginner Investing Starter Kit',
                'category'      => 'course',
                'categoryLabel' => 'Courses & Guides',
                'price'         => '€29',
                'status'        => 'Available',
                'image'         => '',
                'buyUrl'        => '',
                'description'   => 'Practical video modules and spreadsheets on stocks, mutual funds, SIP planning, and building your first portfolio.',
                'highlights'    => ['SIP & Compounding Calculator', 'Stock Research Template', 'Risk Management Basics'],
                'updatedAt'     => date('c'),
            ],
            [
                'id'            => 'type-zero-early-access',
                'title'         => 'Type Zero Pro (Early Access)',
                'category'      => 'digital',
                'categoryLabel' => 'Digital Tools',
                'price'         => '€15',
                'status'        => 'Coming Soon',
                'image'         => '',
                'buyUrl'        => '',
                'description'   => 'Lifetime early-access license for Type Zero local desktop dictation, voice cloning, and meeting notes.',
                'highlights'    => ['100% Offline & Private', 'Fast Desktop Dictation', 'Meeting Note Summaries'],
                'updatedAt'     => date('c'),
            ],
            [
                'id'            => 'dipom-minimalist-hoodie',
                'title'         => 'DIPOM Minimalist Hoodie (Malta Edition)',
                'category'      => 'merch',
                'categoryLabel' => 'Merchandise',
                'price'         => '€45',
                'status'        => 'Coming Soon',
                'image'         => '',
                'buyUrl'        => '',
                'description'   => 'Heavyweight organic cotton hoodie with subtle embroidered Dipom. branding.',
                'highlights'    => ['400 GSM Cotton', 'Unisex Relaxed Fit', 'Limited First Drop'],
                'updatedAt'     => date('c'),
            ],
        ];
        file_put_contents(PRODUCTS_FILE, json_encode($seedProducts, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
    }

    if (!file_exists(ARTICLES_FILE)) {
        $seedArticles = [
            [
                'id'            => 'moving-to-malta-reality',
                'category'      => 'abroad',
                'categoryLabel' => 'Abroad Life',
                'title'         => 'Moving to Malta as an International Student: What Nobody Tells You',
                'date'          => 'Nov 2026',
                'readTime'      => '5 min read',
                'excerpt'       => 'Beyond the sunny Mediterranean photos, here is the honest reality of rent, paperwork, part-time work, and settling into student life in Malta.',
                'content'       => [
                    'When people hear you are moving to Malta to study, they immediately picture blue lagoons, historic streets, and year-round sunshine. While all of that is real, the first few months as an international student come with a steep learning curve.',
                    '<h3>1. Housing &amp; Cost of Living</h3>',
                    'Finding a good room near your college or workplace takes patience. Shared apartments are the norm for students, and budgeting properly for rent, groceries, and transport in your first 90 days makes a huge difference.',
                    '<h3>2. Paperwork &amp; Patience</h3>',
                    'Whether it is residence permits, bank accounts, or local registrations, European bureaucracy moves at its own pace. Keeping every document organized from day one saves weeks of stress.',
                    '<h3>3. Why I Document Everything on DIPOM Abroad</h3>',
                    'I started DIPOM Abroad so future students from India and elsewhere do not have to guess what the real process looks like. If you are planning your move, check out the channel or book a 1-on-1 call from the home page.'
                ],
                'updatedAt'     => date('c'),
            ],
            [
                'id'            => 'student-investing-mindset',
                'category'      => 'finance',
                'categoryLabel' => 'Finance',
                'title'         => 'How to Think About Money & Investing in Your 20s',
                'date'          => 'Nov 2026',
                'readTime'      => '4 min read',
                'excerpt'       => 'You do not need a massive salary to start building financial discipline. Here is how I approach stocks, mutual funds, and side hustles.',
                'content'       => [
                    'Most students wait until they land their "first big job" to start learning about money. The problem is that financial habits are built long before your income grows.',
                    '<h3>Start With Consistency, Not Big Capital</h3>',
                    'Whether you are looking at index funds, mutual funds, or individual stocks, learning how compounding and risk management work early gives you a massive head start.',
                    '<h3>Build Skills That Create Cash Flow</h3>',
                    'Investing multiplies money, but skills and side hustles generate it. On DIPOM Talks, I break down both sides: growing your income and making your money work for you.'
                ],
                'updatedAt'     => date('c'),
            ],
            [
                'id'            => 'building-type-zero',
                'category'      => 'tech',
                'categoryLabel' => 'Tech & Projects',
                'title'         => 'Why I Am Building Type Zero as a Local-First Voice App',
                'date'          => 'Nov 2026',
                'readTime'      => '4 min read',
                'excerpt'       => 'Most modern dictation and meeting-note apps lock you into monthly cloud subscriptions. Here is why I wanted something fast and local.',
                'content'       => [
                    'As a student and creator, I take a lot of notes, outline video scripts, and sit through lectures and meetings. Most voice-to-text tools send everything to the cloud and charge recurring fees.',
                    '<h3>Local Speed &amp; Privacy</h3>',
                    'With Type Zero, the goal is simple: fast desktop dictation, voice cloning, and meeting notes that run locally on your machine.',
                    '<h3>Currently in Testing</h3>',
                    'Right now Type Zero is in active testing while I refine accuracy and performance alongside my studies at Global College Malta.'
                ],
                'updatedAt'     => date('c'),
            ],
        ];
        file_put_contents(ARTICLES_FILE, json_encode($seedArticles, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE), LOCK_EX);
    }
}

function loadJsonFile(string $path): array {
    if (!file_exists($path)) return [];
    $data = json_decode((string) file_get_contents($path), true);
    return is_array($data) ? $data : [];
}

function saveJsonFile(string $path, array $data): void {
    file_put_contents($path, json_encode($data, JSON_PRETTY_PRINT | JSON_UNESCAPED_UNICODE | JSON_UNESCAPED_SLASHES), LOCK_EX);
}

function isAuthenticated(): bool {
    return !empty($_SESSION['admin_logged_in']) && $_SESSION['admin_logged_in'] === true;
}

function requireAuth(): void {
    if (!isAuthenticated()) {
        respond(['error' => 'Unauthorized'], 401);
    }
}

function getCsrfToken(): string {
    if (empty($_SESSION['csrf_token'])) {
        $_SESSION['csrf_token'] = bin2hex(random_bytes(24));
    }
    return (string) $_SESSION['csrf_token'];
}

function requireCsrf(): void {
    $sent = $_SERVER['HTTP_X_CSRF_TOKEN'] ?? '';
    $expected = $_SESSION['csrf_token'] ?? '';
    if ($expected === '' || !hash_equals($expected, $sent)) {
        respond(['error' => 'Invalid or missing CSRF token. Please refresh and sign in again.'], 403);
    }
}

function clientIp(): string {
    $ip = $_SERVER['REMOTE_ADDR'] ?? '0.0.0.0';
    return preg_replace('/[^0-9a-fA-F:.,]/', '', $ip) ?: '0.0.0.0';
}

function checkRateLimit(string $bucket, int $maxHits, int $windowSec, bool $recordHit = true): void {
    $key = $bucket . '_' . hash('sha256', clientIp());
    $now = time();
    $limits = loadJsonFile(RATELIMIT_FILE);
    $hits = array_values(array_filter(
        $limits[$key] ?? [],
        fn($ts) => is_int($ts) && ($now - $ts) < $windowSec
    ));
    if (count($hits) >= $maxHits) {
        respond(['error' => 'Too many requests. Please wait a few minutes and try again.'], 429);
    }
    if ($recordHit) {
        $hits[] = $now;
        $limits[$key] = $hits;
        saveJsonFile(RATELIMIT_FILE, $limits);
    }
}

function recordRateLimitHit(string $bucket, int $windowSec): void {
    $key = $bucket . '_' . hash('sha256', clientIp());
    $now = time();
    $limits = loadJsonFile(RATELIMIT_FILE);
    $hits = array_values(array_filter(
        $limits[$key] ?? [],
        fn($ts) => is_int($ts) && ($now - $ts) < $windowSec
    ));
    $hits[] = $now;
    $limits[$key] = $hits;
    saveJsonFile(RATELIMIT_FILE, $limits);
}

function categoryLabelFor(string $cat): string {
    return match ($cat) {
        'abroad'  => 'Abroad Life',
        'finance' => 'Finance',
        'tech'    => 'Tech & Projects',
        default   => 'General',
    };
}

function productCategoryLabelFor(string $cat): string {
    return match ($cat) {
        'course'  => 'Courses & Guides',
        'merch'   => 'Merchandise',
        'digital' => 'Digital Tools',
        'service' => 'Services',
        default   => 'Other',
    };
}

function ideaCategoryLabelFor(string $cat): string {
    return match ($cat) {
        'business' => 'Business / SaaS',
        'app'      => 'App / Software',
        'website'  => 'Website / Platform',
        'ai'       => 'AI / Automation',
        default    => 'Random Idea',
    };
}

function freeCategoryLabelFor(string $cat): string {
    return match ($cat) {
        'extension' => 'Chrome Extension',
        'template'  => 'Template / Sheet',
        'ebook'     => 'eBook / Guide',
        'tool'      => 'Free Tool / App',
        default     => 'Free Resource',
    };
}

ensureStorage();

$action = $_GET['action'] ?? '';
$method = $_SERVER['REQUEST_METHOD'] ?? 'GET';

switch ($action) {
    /* ——— PUBLIC: List articles ——— */
    case 'articles':
        $articles = loadJsonFile(ARTICLES_FILE);
        respond(['articles' => $articles]);

    /* ——— PUBLIC: Submit consulting booking ——— */
    case 'book':
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        checkRateLimit('book', 5, 3600, true);
        $in = readJsonInput();

        $name     = mb_substr(trim((string) ($in['name'] ?? '')), 0, 120);
        $email    = mb_substr(trim((string) ($in['email'] ?? '')), 0, 160);
        $whatsapp = mb_substr(trim((string) ($in['whatsapp'] ?? '')), 0, 40);
        $topic    = mb_substr(trim((string) ($in['topic'] ?? 'General')), 0, 100);
        $prefTime = mb_substr(trim((string) ($in['preferredTime'] ?? 'Flexible')), 0, 100);
        $notes    = mb_substr(trim((string) ($in['notes'] ?? '')), 0, 2000);

        if ($name === '' || $email === '' || $whatsapp === '' || $notes === '') {
            respond(['error' => 'Missing required booking fields'], 400);
        }
        if (!filter_var($email, FILTER_VALIDATE_EMAIL)) {
            respond(['error' => 'Invalid email address'], 400);
        }

        $bookings = loadJsonFile(BOOKINGS_FILE);
        $newBooking = [
            'id'            => 'bk_' . bin2hex(random_bytes(5)),
            'name'          => $name,
            'email'         => $email,
            'whatsapp'      => $whatsapp,
            'topic'         => $topic,
            'preferredTime' => $prefTime !== '' ? $prefTime : 'Flexible',
            'notes'         => $notes,
            'status'        => 'Pending',
            'adminNote'     => '',
            'createdAt'     => date('c'),
        ];
        array_unshift($bookings, $newBooking);
        saveJsonFile(BOOKINGS_FILE, $bookings);

        respond(['success' => true, 'booking' => $newBooking]);

    /* ——— AUTH: Check session ——— */
    case 'me':
        $auth = loadJsonFile(AUTH_FILE);
        respond([
            'authenticated' => isAuthenticated(),
            'username'      => isAuthenticated() ? ($auth['username'] ?? DEFAULT_USERNAME) : null,
            'csrfToken'     => isAuthenticated() ? getCsrfToken() : null,
        ]);

    /* ——— AUTH: Login ——— */
    case 'login':
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        checkRateLimit('login_fail', 5, 900, false);
        $in = readJsonInput();
        $username = trim((string) ($in['username'] ?? ''));
        $password = (string) ($in['password'] ?? '');

        $auth = loadJsonFile(AUTH_FILE);
        $validUser = hash_equals((string) ($auth['username'] ?? DEFAULT_USERNAME), $username);
        $validPass = password_verify($password, (string) ($auth['passwordHash'] ?? DEFAULT_HASH));

        if (!$validUser || !$validPass) {
            recordRateLimitHit('login_fail', 900);
            respond(['error' => 'Invalid Admin ID or Password'], 401);
        }

        session_regenerate_id(true);
        $_SESSION['admin_logged_in'] = true;
        $csrf = getCsrfToken();
        respond(['success' => true, 'username' => $username, 'csrfToken' => $csrf]);

    /* ——— AUTH: Logout ——— */
    case 'logout':
        $_SESSION = [];
        session_destroy();
        respond(['success' => true]);

    /* ——— ADMIN: Change Password ——— */
    case 'change_password':
        requireAuth();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        requireCsrf();
        $in = readJsonInput();
        $current = (string) ($in['currentPassword'] ?? '');
        $next    = (string) ($in['newPassword'] ?? '');

        if (strlen($next) < 8) {
            respond(['error' => 'New password must be at least 8 characters'], 400);
        }

        $auth = loadJsonFile(AUTH_FILE);
        if (!password_verify($current, (string) ($auth['passwordHash'] ?? ''))) {
            respond(['error' => 'Current password is incorrect'], 400);
        }

        $auth['passwordHash'] = password_hash($next, PASSWORD_BCRYPT);
        saveJsonFile(AUTH_FILE, $auth);
        respond(['success' => true]);

    /* ——— ADMIN: List Bookings ——— */
    case 'bookings':
        requireAuth();
        $bookings = loadJsonFile(BOOKINGS_FILE);
        respond(['bookings' => $bookings]);

    /* ——— ADMIN: Update Booking Status & Note ——— */
    case 'update_booking':
        requireAuth();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        requireCsrf();
        $in = readJsonInput();
        $id        = trim((string) ($in['id'] ?? ''));
        $status    = trim((string) ($in['status'] ?? 'Pending'));
        $adminNote = trim((string) ($in['adminNote'] ?? ''));

        $allowedStatuses = ['Pending', 'Confirmed', 'Completed', 'Cancelled'];
        if (!in_array($status, $allowedStatuses, true)) {
            respond(['error' => 'Invalid booking status'], 400);
        }

        $bookings = loadJsonFile(BOOKINGS_FILE);
        $found = false;
        foreach ($bookings as &$bk) {
            if (($bk['id'] ?? '') === $id) {
                $bk['status']    = $status;
                $bk['adminNote'] = $adminNote;
                $bk['updatedAt'] = date('c');
                $found = true;
                break;
            }
        }
        unset($bk);

        if (!$found) respond(['error' => 'Booking not found'], 404);
        saveJsonFile(BOOKINGS_FILE, $bookings);
        respond(['success' => true]);

    /* ——— ADMIN: Delete Booking ——— */
    case 'delete_booking':
        requireAuth();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        requireCsrf();
        $in = readJsonInput();
        $id = trim((string) ($in['id'] ?? ''));

        $bookings = array_values(array_filter(
            loadJsonFile(BOOKINGS_FILE),
            fn($bk) => ($bk['id'] ?? '') !== $id
        ));
        saveJsonFile(BOOKINGS_FILE, $bookings);
        respond(['success' => true]);

    /* ——— ADMIN: Create or Update Article ——— */
    case 'save_article':
        requireAuth();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        requireCsrf();
        $in = readJsonInput();

        $id       = trim((string) ($in['id'] ?? ''));
        $title    = trim((string) ($in['title'] ?? ''));
        $category = trim((string) ($in['category'] ?? 'abroad'));
        $date     = trim((string) ($in['date'] ?? date('M Y')));
        $readTime = trim((string) ($in['readTime'] ?? '4 min read'));
        $excerpt  = trim((string) ($in['excerpt'] ?? ''));
        $image    = trim((string) ($in['image'] ?? ''));
        $content  = $in['content'] ?? [];
        $rawLinks = $in['affiliateLinks'] ?? [];

        $affiliateLinks = [];
        if (is_array($rawLinks)) {
            foreach ($rawLinks as $lnk) {
                $lbl = trim((string) ($lnk['label'] ?? ''));
                $url = trim((string) ($lnk['url'] ?? ''));
                if ($lbl !== '' && $url !== '') {
                    $affiliateLinks[] = ['label' => $lbl, 'url' => $url];
                }
            }
        }

        if ($title === '' || $excerpt === '' || empty($content)) {
            respond(['error' => 'Title, excerpt, and content are required'], 400);
        }

        if (!is_array($content)) {
            $content = array_values(array_filter(
                array_map('trim', preg_split('/\r?\n\r?\n/', (string) $content)),
                fn($p) => $p !== ''
            ));
        }

        $articles = loadJsonFile(ARTICLES_FILE);
        $catLabel = categoryLabelFor($category);

        if ($id === '') {
            $slug = strtolower(trim((string) preg_replace('/[^a-zA-Z0-9]+/', '-', $title), '-'));
            $id = ($slug !== '' ? $slug : 'post') . '-' . substr(bin2hex(random_bytes(3)), 0, 4);
            $newArticle = [
                'id'             => $id,
                'category'       => $category,
                'categoryLabel'  => $catLabel,
                'title'          => $title,
                'date'           => $date,
                'readTime'       => $readTime,
                'excerpt'        => $excerpt,
                'image'          => $image,
                'affiliateLinks' => $affiliateLinks,
                'content'        => $content,
                'updatedAt'      => date('c'),
            ];
            array_unshift($articles, $newArticle);
            saveJsonFile(ARTICLES_FILE, $articles);
            respond(['success' => true, 'article' => $newArticle]);
        }

        $updated = null;
        foreach ($articles as &$art) {
            if (($art['id'] ?? '') === $id) {
                $art['category']       = $category;
                $art['categoryLabel']  = $catLabel;
                $art['title']          = $title;
                $art['date']           = $date;
                $art['readTime']       = $readTime;
                $art['excerpt']        = $excerpt;
                $art['image']          = $image;
                $art['affiliateLinks'] = $affiliateLinks;
                $art['content']        = $content;
                $art['updatedAt']      = date('c');
                $updated = $art;
                break;
            }
        }
        unset($art);

        if ($updated === null) respond(['error' => 'Article not found'], 404);
        saveJsonFile(ARTICLES_FILE, $articles);
        respond(['success' => true, 'article' => $updated]);

    /* ——— ADMIN: Delete Article ——— */
    case 'delete_article':
        requireAuth();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        requireCsrf();
        $in = readJsonInput();
        $id = trim((string) ($in['id'] ?? ''));

        $articles = array_values(array_filter(
            loadJsonFile(ARTICLES_FILE),
            fn($art) => ($art['id'] ?? '') !== $id
        ));
        saveJsonFile(ARTICLES_FILE, $articles);
        respond(['success' => true]);

    /* ——— ADMIN: Upload Image (for Articles or Marketplace) ——— */
    case 'upload_image':
        requireAuth();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        requireCsrf();
        if (empty($_FILES['image']) || $_FILES['image']['error'] !== UPLOAD_ERR_OK) {
            respond(['error' => 'Please select a valid image file'], 400);
        }
        if ($_FILES['image']['size'] > 5 * 1024 * 1024) {
            respond(['error' => 'Image must be smaller than 5 MB'], 400);
        }

        $finfo = new finfo(FILEINFO_MIME_TYPE);
        $mime  = $finfo->file($_FILES['image']['tmp_name']);
        $extMap = [
            'image/jpeg' => 'jpg',
            'image/png'  => 'png',
            'image/webp' => 'webp',
            'image/gif'  => 'gif',
        ];
        if (!isset($extMap[$mime])) {
            respond(['error' => 'Only JPG, PNG, WebP, or GIF images are allowed'], 400);
        }

        if (!is_dir(UPLOAD_DIR)) {
            mkdir(UPLOAD_DIR, 0755, true);
        }
        $filename = 'img_' . date('Ymd_His') . '_' . bin2hex(random_bytes(3)) . '.' . $extMap[$mime];
        $dest     = UPLOAD_DIR . '/' . $filename;
        if (!move_uploaded_file($_FILES['image']['tmp_name'], $dest)) {
            respond(['error' => 'Failed to save uploaded image'], 500);
        }
        respond(['success' => true, 'url' => 'assets/uploads/' . $filename]);

    /* ——— PUBLIC: List Marketplace Products ——— */
    case 'products':
        $products = loadJsonFile(PRODUCTS_FILE);
        respond(['products' => $products]);

    /* ——— ADMIN: Create or Update Marketplace Product ——— */
    case 'save_product':
        requireAuth();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        requireCsrf();
        $in = readJsonInput();

        $id          = trim((string) ($in['id'] ?? ''));
        $title       = trim((string) ($in['title'] ?? ''));
        $category    = trim((string) ($in['category'] ?? 'course'));
        $price       = trim((string) ($in['price'] ?? '€0'));
        $status      = trim((string) ($in['status'] ?? 'Available'));
        $image       = trim((string) ($in['image'] ?? ''));
        $buyUrl      = trim((string) ($in['buyUrl'] ?? ''));
        $description = trim((string) ($in['description'] ?? ''));
        $highlights  = $in['highlights'] ?? [];

        if ($title === '' || $description === '') {
            respond(['error' => 'Product title and description are required'], 400);
        }
        if (!is_array($highlights)) {
            $highlights = array_values(array_filter(
                array_map('trim', explode("\n", (string) $highlights)),
                fn($h) => $h !== ''
            ));
        }

        $products = loadJsonFile(PRODUCTS_FILE);
        $catLabel = productCategoryLabelFor($category);

        if ($id === '') {
            $slug = strtolower(trim((string) preg_replace('/[^a-zA-Z0-9]+/', '-', $title), '-'));
            $id = ($slug !== '' ? $slug : 'item') . '-' . substr(bin2hex(random_bytes(3)), 0, 4);
            $newProduct = [
                'id'            => $id,
                'title'         => $title,
                'category'      => $category,
                'categoryLabel' => $catLabel,
                'price'         => $price !== '' ? $price : 'Free',
                'status'        => $status,
                'image'         => $image,
                'buyUrl'        => $buyUrl,
                'description'   => $description,
                'highlights'    => $highlights,
                'updatedAt'     => date('c'),
            ];
            array_unshift($products, $newProduct);
            saveJsonFile(PRODUCTS_FILE, $products);
            respond(['success' => true, 'product' => $newProduct]);
        }

        $updated = null;
        foreach ($products as &$prod) {
            if (($prod['id'] ?? '') === $id) {
                $prod['title']         = $title;
                $prod['category']      = $category;
                $prod['categoryLabel'] = $catLabel;
                $prod['price']         = $price !== '' ? $price : 'Free';
                $prod['status']        = $status;
                $prod['image']         = $image;
                $prod['buyUrl']        = $buyUrl;
                $prod['description']   = $description;
                $prod['highlights']    = $highlights;
                $prod['updatedAt']     = date('c');
                $updated = $prod;
                break;
            }
        }
        unset($prod);

        if ($updated === null) respond(['error' => 'Product not found'], 404);
        saveJsonFile(PRODUCTS_FILE, $products);
        respond(['success' => true, 'product' => $updated]);

    /* ——— ADMIN: Delete Marketplace Product ——— */
    case 'delete_product':
        requireAuth();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        requireCsrf();
        $in = readJsonInput();
        $id = trim((string) ($in['id'] ?? ''));

        $products = array_values(array_filter(
            loadJsonFile(PRODUCTS_FILE),
            fn($p) => ($p['id'] ?? '') !== $id
        ));
        saveJsonFile(PRODUCTS_FILE, $products);
        respond(['success' => true]);

    /* ——— PUBLIC: List Ideas ——— */
    case 'ideas':
        $ideas = loadJsonFile(IDEAS_FILE);
        respond(['ideas' => $ideas]);

    /* ——— ADMIN: Create or Update Idea ——— */
    case 'save_idea':
        requireAuth();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        requireCsrf();
        $in = readJsonInput();

        $id           = trim((string) ($in['id'] ?? ''));
        $title        = trim((string) ($in['title'] ?? ''));
        $category     = trim((string) ($in['category'] ?? 'business'));
        $status       = trim((string) ($in['status'] ?? 'Open Idea'));
        $summary      = trim((string) ($in['summary'] ?? ''));
        $details      = trim((string) ($in['details'] ?? ''));
        $instructions = trim((string) ($in['instructions'] ?? ''));
        $liveUrl      = trim((string) ($in['liveUrl'] ?? ''));
        $allowCopy    = isset($in['allowCopy']) ? (bool) $in['allowCopy'] : true;

        if ($title === '' || $summary === '' || $details === '') {
            respond(['error' => 'Title, summary, and full details are required'], 400);
        }

        $ideas    = loadJsonFile(IDEAS_FILE);
        $catLabel = ideaCategoryLabelFor($category);

        if ($id === '') {
            $slug = strtolower(trim((string) preg_replace('/[^a-zA-Z0-9]+/', '-', $title), '-'));
            $id = ($slug !== '' ? $slug : 'idea') . '-' . substr(bin2hex(random_bytes(3)), 0, 4);
            $newIdea = [
                'id'            => $id,
                'title'         => $title,
                'category'      => $category,
                'categoryLabel' => $catLabel,
                'status'        => $status,
                'summary'       => $summary,
                'details'       => $details,
                'instructions'  => $instructions,
                'liveUrl'       => $liveUrl,
                'allowCopy'     => $allowCopy,
                'updatedAt'     => date('c'),
            ];
            array_unshift($ideas, $newIdea);
            saveJsonFile(IDEAS_FILE, $ideas);
            respond(['success' => true, 'idea' => $newIdea]);
        }

        $updated = null;
        foreach ($ideas as &$idea) {
            if (($idea['id'] ?? '') === $id) {
                $idea['title']         = $title;
                $idea['category']      = $category;
                $idea['categoryLabel'] = $catLabel;
                $idea['status']        = $status;
                $idea['summary']       = $summary;
                $idea['details']       = $details;
                $idea['instructions']  = $instructions;
                $idea['liveUrl']       = $liveUrl;
                $idea['allowCopy']     = $allowCopy;
                $idea['updatedAt']     = date('c');
                $updated = $idea;
                break;
            }
        }
        unset($idea);

        if ($updated === null) respond(['error' => 'Idea not found'], 404);
        saveJsonFile(IDEAS_FILE, $ideas);
        respond(['success' => true, 'idea' => $updated]);

    /* ——— ADMIN: Delete Idea ——— */
    case 'delete_idea':
        requireAuth();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        requireCsrf();
        $in = readJsonInput();
        $id = trim((string) ($in['id'] ?? ''));

        $ideas = array_values(array_filter(
            loadJsonFile(IDEAS_FILE),
            fn($item) => ($item['id'] ?? '') !== $id
        ));
        saveJsonFile(IDEAS_FILE, $ideas);
        respond(['success' => true]);

    /* ——— PUBLIC: List Free Items ——— */
    case 'free_items':
        $items = loadJsonFile(FREE_ITEMS_FILE);
        respond(['items' => $items]);

    /* ——— ADMIN: Create or Update Free Item ——— */
    case 'save_free_item':
        requireAuth();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        requireCsrf();
        $in = readJsonInput();

        $id           = trim((string) ($in['id'] ?? ''));
        $title        = trim((string) ($in['title'] ?? ''));
        $category     = trim((string) ($in['category'] ?? 'extension'));
        $badge        = trim((string) ($in['badge'] ?? '100% Free'));
        $summary      = trim((string) ($in['summary'] ?? ''));
        $downloadUrl  = trim((string) ($in['downloadUrl'] ?? ''));
        $repoUrl      = trim((string) ($in['repoUrl'] ?? ''));
        $instructions = trim((string) ($in['instructions'] ?? ''));
        $highlights   = $in['highlights'] ?? [];

        if ($title === '' || $summary === '' || $downloadUrl === '') {
            respond(['error' => 'Title, summary, and download URL are required'], 400);
        }
        if (!is_array($highlights)) {
            $highlights = array_values(array_filter(
                array_map('trim', explode("\n", (string) $highlights)),
                fn($h) => $h !== ''
            ));
        }

        $items    = loadJsonFile(FREE_ITEMS_FILE);
        $catLabel = freeCategoryLabelFor($category);

        if ($id === '') {
            $slug = strtolower(trim((string) preg_replace('/[^a-zA-Z0-9]+/', '-', $title), '-'));
            $id = ($slug !== '' ? $slug : 'free-item') . '-' . substr(bin2hex(random_bytes(3)), 0, 4);
            $newItem = [
                'id'            => $id,
                'title'         => $title,
                'category'      => $category,
                'categoryLabel' => $catLabel,
                'badge'         => $badge !== '' ? $badge : '100% Free',
                'summary'       => $summary,
                'downloadUrl'   => $downloadUrl,
                'repoUrl'       => $repoUrl,
                'instructions'  => $instructions,
                'highlights'    => $highlights,
                'updatedAt'     => date('c'),
            ];
            array_unshift($items, $newItem);
            saveJsonFile(FREE_ITEMS_FILE, $items);
            respond(['success' => true, 'item' => $newItem]);
        }

        $updated = null;
        foreach ($items as &$it) {
            if (($it['id'] ?? '') === $id) {
                $it['title']         = $title;
                $it['category']      = $category;
                $it['categoryLabel'] = $catLabel;
                $it['badge']         = $badge !== '' ? $badge : '100% Free';
                $it['summary']       = $summary;
                $it['downloadUrl']   = $downloadUrl;
                $it['repoUrl']       = $repoUrl;
                $it['instructions']  = $instructions;
                $it['highlights']    = $highlights;
                $it['updatedAt']     = date('c');
                $updated = $it;
                break;
            }
        }
        unset($it);

        if ($updated === null) respond(['error' => 'Free item not found'], 404);
        saveJsonFile(FREE_ITEMS_FILE, $items);
        respond(['success' => true, 'item' => $updated]);

    /* ——— ADMIN: Delete Free Item ——— */
    case 'delete_free_item':
        requireAuth();
        if ($method !== 'POST') respond(['error' => 'Method not allowed'], 405);
        requireCsrf();
        $in = readJsonInput();
        $id = trim((string) ($in['id'] ?? ''));

        $items = array_values(array_filter(
            loadJsonFile(FREE_ITEMS_FILE),
            fn($it) => ($it['id'] ?? '') !== $id
        ));
        saveJsonFile(FREE_ITEMS_FILE, $items);
        respond(['success' => true]);

    default:
        respond(['error' => 'Unknown action'], 400);
}
