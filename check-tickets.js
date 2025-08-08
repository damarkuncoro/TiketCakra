import { PrismaClient } from '@prisma/client';

const prisma = new PrismaClient();

async function checkTickets() {
  try {
    console.log('🔍 Checking tickets in database...');
    
    const tickets = await prisma.ticket.findMany({
      select: {
        id: true,
        ticketNumber: true,
        customerNumber: true,
        issueDescription: true,
        status: true,
        priority: true
      },
      orderBy: {
        createdAt: 'desc'
      }
    });
    
    console.log(`\n📊 Found ${tickets.length} tickets:`);
    console.log('=' .repeat(80));
    
    tickets.forEach((ticket, index) => {
      console.log(`${index + 1}. ID: ${ticket.id}`);
      console.log(`   Ticket Number: ${ticket.ticketNumber}`);
      console.log(`   Customer: ${ticket.customerNumber}`);
      console.log(`   Status: ${ticket.status}`);
      console.log(`   Priority: ${ticket.priority}`);
      console.log(`   Issue: ${ticket.issueDescription.substring(0, 60)}...`);
      console.log('-'.repeat(80));
    });
    
    console.log('\n✅ Check completed!');
  } catch (error) {
    console.error('❌ Error checking tickets:', error);
  } finally {
    await prisma.$disconnect();
  }
}

checkTickets();