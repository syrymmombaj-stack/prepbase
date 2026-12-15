const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

const choice = (A, B, C, D) => [{id:"A",text:A},{id:"B",text:B},{id:"C",text:C},{id:"D",text:D}];
const banks = [
  {
    title: "Reading & Writing Question Bank",
    section: "Reading & Writing",
    durationMin: 20,
    questions: [
      ["EASY","Transitions","The community garden began as a small volunteer project. ___, it now supplies fresh vegetables to three neighborhood kitchens.","Moreover","As a result","Nevertheless","For example","B","The second sentence describes an outcome of the project's growth, so “As a result” is the clearest causal transition."],
      ["EASY","Grammar: subject–verb agreement","Each of the research teams ___ its findings in a separate report.","present","presents","presenting","have presented","B","The subject is “Each,” which is singular; it takes the singular verb “presents.”"],
      ["EASY","Words in context","In the passage, the word “novel” most nearly means “___.”","unusual","fictional","recent","complicated","A","In this context, “novel” means new or original, so “unusual” is the closest choice."],
      ["MEDIUM","Rhetorical synthesis","A student wants to emphasize that a study included participants from several age groups. Which sentence best uses the notes? Notes: 240 participants; ages 18–74; four age groups.","The study was completed by 240 participants.","Participants ranged in age from 18 to 74, representing four age groups.","The study included adults and was published recently.","Four groups participated in a study about age.","B","This choice directly highlights the range of ages and the four groups, matching the stated goal."],
      ["MEDIUM","Grammar: punctuation","The observatory's new telescope has a wide field of view ___ it can capture several nearby galaxies in a single image.",", therefore","; therefore,",": therefore"," therefore,","B","Two independent clauses are joined by the conjunctive adverb “therefore”; use a semicolon before it and a comma after it."],
      ["MEDIUM","Central ideas","A passage explains that urban trees cool streets, absorb stormwater, and provide habitat. Which choice best states its central idea?","Urban trees require regular maintenance.","City trees offer several environmental benefits.","Stormwater is the main threat to city parks.","Most wildlife lives outside urban areas.","B","The passage lists multiple benefits, so the broad statement about several environmental benefits best captures its central idea."],
      ["HARD","Inference","A historian notes that a town's population remained stable while its number of registered businesses doubled. Which inference is best supported?","Every resident opened a business.","The average number of businesses per resident increased.","The town's population was cut in half.","All new businesses were profitable.","B","With population stable and business count doubled, businesses per resident increased; the other choices go beyond the evidence."],
      ["HARD","Textual evidence","A researcher argues that a species adapts quickly to changing temperatures. Which finding would most strongly support the claim?","The species occupies a large geographic area.","The species' activity patterns shifted within two generations after a temperature change.","The species was first documented a century ago.","Several related species live in colder regions.","B","A measured behavioral shift within two generations directly demonstrates a rapid response to temperature change."],
      ["HARD","Grammar: sentence boundaries","Which choice correctly combines the sentences? “The archive digitized 8,000 letters. Researchers can now search the collection remotely.”","The archive digitized 8,000 letters, researchers can now search remotely.","The archive digitized 8,000 letters; researchers can now search the collection remotely.","The archive digitized 8,000 letters researchers, can now search remotely.","The archive digitized 8,000 letters: and researchers can now search remotely.","B","A semicolon correctly joins two closely related independent clauses."],
    ]
  },
  {
    title: "Math Question Bank",
    section: "Math",
    durationMin: 25,
    questions: [
      ["EASY","Linear equations","If 3x + 5 = 20, what is the value of x?","3","5","7","15","B","Subtract 5 from both sides to get 3x = 15, then divide by 3: x = 5."],
      ["EASY","Ratios","A recipe uses 2 cups of rice for every 3 cups of water. How many cups of water are needed for 6 cups of rice?","4","6","9","12","C","The rice amount is multiplied by 3, so multiply the water amount by 3 as well: 3 × 3 = 9."],
      ["EASY","Percentages","A jacket costs $80 and is discounted by 25%. What is the sale price?","$20","$55","$60","$65","C","Twenty-five percent of $80 is $20; subtract the discount: $80 − $20 = $60."],
      ["MEDIUM","Quadratics","The equation x² − 7x + 12 = 0 has two solutions. What is the larger solution?","3","4","6","12","B","Factor the expression as (x − 3)(x − 4) = 0. The solutions are 3 and 4; the larger is 4."],
      ["MEDIUM","Functions","If f(x) = 2x² − 3, what is f(−2)?","1","5","8","11","B","Substitute −2: 2(−2)² − 3 = 2·4 − 3 = 5."],
      ["MEDIUM","Systems of equations","If x + y = 11 and x − y = 3, what is the value of x?","4","7","8","14","B","Add the equations: 2x = 14, so x = 7."],
      ["HARD","Nonlinear equations","For what value of k does x² + kx + 16 = 0 have exactly one real solution?","−8 or 8","−4 or 4","0","16","A","A repeated real root requires discriminant 0: k² − 64 = 0, so k = ±8."],
      ["HARD","Exponential growth","A quantity is multiplied by 1.2 every hour. If its initial value is 50, which expression gives its value after t hours?","50 + 1.2t","50(1.2)^t","1.2(50)^t","50t + 1.2","B","Repeated multiplication by a growth factor of 1.2 is modeled by 50(1.2)^t."],
      ["HARD","Geometry","A circle has circumference 18π. What is its area?","18π","36π","81π","324π","C","C = 2πr = 18π, so r = 9. Area = πr² = 81π."],
    ]
  }
];

async function main() {
  const invitedEmail = "syrymmk009@gmail.com";
  await prisma.user.upsert({
    where: { email: invitedEmail },
    update: {},
    create: { email: invitedEmail, role: "STUDENT" },
  });
  console.log("Ensured student account:", invitedEmail);

  for (const bank of banks) {
    const existing = await prisma.test.findFirst({ where: { title: bank.title } });
    if (existing) { console.log("Already seeded:", bank.title); continue; }
    await prisma.test.create({
      data: {
        title: bank.title,
        sections: {
          create: {
            title: bank.section,
            order: 1,
            durationMin: bank.durationMin,
            questions: {
              create: bank.questions.map(([difficulty, skill, text, a, b, c, d, answerKey, explanation], index) => ({
                order: index + 1,
                difficulty, skill, text, options: choice(a,b,c,d), answerKey, explanation
              }))
            }
          }
        }
      }
    });
    console.log("Seeded:", bank.title);
  }
}
main().catch(e => { console.error(e); process.exit(1); }).finally(async () => prisma.$disconnect());
