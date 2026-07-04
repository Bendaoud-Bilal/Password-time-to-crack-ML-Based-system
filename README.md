# Password Freeze

Time-to-Crack Prediction Engine - A minimal, fast password analysis tool.

## Features

- **Time-to-Crack Prediction** - Estimate how long it would take to crack a password using zxcvbn
- **Password Strength Analysis** - Get detailed feedback on password strength with score (0-4)
- **Secure Password Generator** - Generate cryptographically strong passwords with customizable options
- **Analysis History** - View recent password analyses stored in SQLite
- **Password Visibility Toggle** - Hide/show password input
- **Save Analysis** - Save password analysis to history
- **Remove Analysis** - Delete saved analyses from history

## How Time-to-Crack Prediction Works

The engine uses **zxcvbn** (Zero-Knowledge Password Strength Estimation), a realistic password strength estimator developed by Dropbox.

### Key Techniques Used by zxcvbn

#### 1. Pattern Matching (The Core)

zxcvbn detects multiple patterns in passwords:

| Pattern Type | Example | Detection Method |
|--------------|---------|------------------|
| Dictionary words | `password`, `dragon` | English + other languages |
| Common passwords | `123456`, `admin` | Leaked password databases (~30M passwords) |
| Keyboard patterns | `qwerty`, `asdf`, `qazwsx` | Adjacent keys on QWERTY, Dvorak, Keypad |
| Repeated sequences | `aaa`, `123123` | Regex pattern matching |
| Date patterns | `1990`, `1025`, `1/1/90` | Date format detection |
| L33t speak | `p@ssw0rd` → `password` | Reverses substitutions (a→@, o→0) |

#### 2. Statistical Analysis

zxcvbn uses **frequency lists** from billions of leaked passwords:
- Rank: How common is this password? (#1 = most common)
- Rank 1 = instant crack, Rank 100,000 = much harder

#### 3. Entropy Calculation

Uses **information theory** to calculate bits of entropy:
```
entropy = log2(charset_size ^ password_length)
```
But zxcvbn adjusts based on patterns found.

#### 4. Crack Time Estimation

Different scenarios with different guessing speeds:

| Scenario | Guesses/Second | Description |
|----------|---------------|-------------|
| Online attack | 10-100 | Website rate limiting |
| Offline fast hash | 10^10 | MD5, SHA1 on GPU |
| **Offline slow hash** | 10,000 | bcrypt, scrypt, Argon2 |

Our app uses **offline slow hashing** (10,000 guesses/sec) - realistic for a stolen database.

#### 5. Scoring System (0-4)

| Score | Label | Meaning | Crack Time |
|-------|-------|---------|------------|
| 0 | Very Weak | Extremely common password | < 10^3 seconds |
| 1 | Weak | Common patterns | < 10^6 seconds |
| 2 | Fair | Some complexity | < 10^8 seconds |
| 3 | Strong | Good complexity | < 10^10 seconds |
| 4 | Very Strong | Excellent complexity | > 10^10 seconds |

### Example Breakdown

For password `"Tr0ub4dor&3"`:

```
zxcvbn detects:
1. "Tr0ub4dor" → dictionary word "troubadour" with l33t (o→0, a→4)
2. "&3" → special chars + digits

Crack time: ~ centuries (if not for dictionary word)
Score: 3 (dictionary word reduces it from 4)
```

### Why It's Better Than Traditional Checkers

| Traditional | zxcvbn |
|-------------|--------|
| `length >= 8` | Detects dictionary words |
| `hasUppercase` | Detects keyboard patterns |
| `hasNumber` | Detects dates |
| `hasSymbol` | Detects repeated sequences |
| Just adds entropy | Adjusts entropy based on **patterns found** |

### What Affects Crack Time

- **Length** - Longer passwords are exponentially harder to crack
- **Character variety** - Mix of uppercase, lowercase, numbers, and symbols
- **Avoid dictionary words** - Common patterns, dates, keyboard patterns (qwerty)
- **Personal info** - Don't use names, birthdays, or related words

## Quick Start

```bash
# Install dependencies
bun install

# Run the server
bun run src/index.ts
```

Open http://localhost:3000

## API Endpoints

| Method | Endpoint | Description |
|--------|----------|-------------|
| POST | `/api/analyze` | Analyze password strength (no save) |
| POST | `/api/save` | Save analysis to history |
| POST | `/api/generate` | Generate secure password |
| GET | `/api/history` | Get recent analyses |
| DELETE | `/api/history/:id` | Delete specific analysis |

### Analyze Example

```bash
curl -X POST http://localhost:3000/api/analyze \
  -H "Content-Type: application/json" \
  -d '{"password": "MyStr0ng!P@ss"}'
```

Response:
```json
{
  "score": 4,
  "crack_time": "4 months",
  "crack_time_seconds": 10000001,
  "feedback": {
    "warning": "",
    "suggestions": []
  }
}
```

### Generate Example

```bash
curl -X POST http://localhost:3000/api/generate \
  -H "Content-Type: application/json" \
  -d '{"length": 20, "options": {"uppercase": true, "lowercase": true, "numbers": true, "symbols": true}}'
```

## Tech Stack

- **Bun** - Fast JavaScript runtime
- **zxcvbn** - Password strength estimation
- **Bun:SQLite** - Built-in SQLite database
- **EJS** - Templating

## Design

Distinctive "security vault" aesthetic with:
- Dark theme with amber/gold accents
- Sora + IBM Plex Mono typography
- Gradient mesh background with noise texture
- Smooth animations and transitions

## License

MIT
