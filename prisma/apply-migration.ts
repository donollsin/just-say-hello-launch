import { PrismaClient } from '@prisma/client'
import fs from 'fs'
import path from 'path'

const prisma = new PrismaClient()

// Update this if you later create a new migration:
const migrationFile = path.resolve(
  './prisma/migrations/20250101000000_add_plant_elder_groups/migration.sql'
)

if (!fs.existsSync(migrationFile)) {
  console.error(`❌ Migration file not found: ${migrationFile}`)
  process.exit(1)
}

const rawSQL = fs.readFileSync(migrationFile, 'utf-8')

// Very light splitter: handles typical Prisma migration files (semicolon-terminated statements).
// If your SQL contains procedures/functions with internal semicolons, use a proper SQL parser instead.
function splitStatements(sql: string): string[] {
  // Split by semicolon first, but be careful with DO $$ blocks
  const statements: string[] = []
  let buffer = ''
  let inDoBlock = false
  let dollarDepth = 0
  
  for (let i = 0; i < sql.length; i++) {
    const char = sql[i]
    buffer += char
    
    // Track DO $$ blocks
    if (sql.substring(i, i + 2) === '$$') {
      dollarDepth++
      i++ // Skip next character
      continue
    }
    
    if (char === ';') {
      // Check if we're inside a DO $$ block
      if (dollarDepth > 0 && dollarDepth % 2 === 0) {
        // We're outside the DO block
        if (!inDoBlock) {
          inDoBlock = true
        } else {
          inDoBlock = false
        }
        dollarDepth = 0
      }
      
      // If not in a DO block, this semicolon ends the statement
      if (!inDoBlock) {
        const stmt = buffer.trim()
        if (stmt) statements.push(stmt)
        buffer = ''
      }
    }
  }
  
  // Add any remaining content
  const tail = buffer.trim()
  if (tail) statements.push(tail)
  
  // Filter out pure comments and empty statements
  return statements.filter(s => s.replace(/--.*$/gm, '').replace(/\/\*.*?\*\//gs, '').trim().length > 0)
}

async function main() {
  console.log(`🚀 Applying migration: ${migrationFile}`)
  console.log('--- SQL Preview (first 10 lines) ---')
  console.log(rawSQL.split('\n').slice(0, 10).join('\n'))
  console.log('------------------------------------')

  const statements = splitStatements(rawSQL)
  if (!statements.length) {
    console.error('❌ No executable SQL statements found.')
    process.exit(1)
  }

  try {
    await prisma.$executeRawUnsafe('BEGIN')
    for (const [i, stmt] of statements.entries()) {
      console.log(`▶️  Running statement ${i + 1}/${statements.length}`)
      await prisma.$executeRawUnsafe(stmt)
    }
    await prisma.$executeRawUnsafe('COMMIT')
    console.log('✅ Migration applied successfully.')
  } catch (err) {
    console.error('❌ Migration failed — rolling back.')
    try {
      await prisma.$executeRawUnsafe('ROLLBACK')
    } catch (rollbackErr) {
      console.error('⚠️ Rollback error:', rollbackErr)
    }
    throw err
  } finally {
    await prisma.$disconnect()
  }
}

main().catch(err => {
  console.error(err)
  process.exit(1)
})
