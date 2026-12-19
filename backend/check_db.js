const { PrismaClient } = require('@prisma/client');
const prisma = new PrismaClient();

async function main() {
    console.log('--- USERS ---');
    const users = await prisma.user.findMany();
    console.log(JSON.stringify(users, null, 2));

    console.log('\n--- INTERVIEWS ---');
    const interviews = await prisma.interview.findMany({
        include: { score: true, questions: true }
    });
    console.log(JSON.stringify(interviews, null, 2));

    console.log('\n--- SCORES ---');
    const scores = await prisma.score.findMany();
    console.log(JSON.stringify(scores, null, 2));
}

main()
    .catch((e) => {
        console.error(e);
    })
    .finally(async () => {
        await prisma.$disconnect();
    });
