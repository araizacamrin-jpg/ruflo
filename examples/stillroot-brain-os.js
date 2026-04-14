// StillRoot Brain OS - Simple AI Agent Runner
// This is beginner-friendly code. Read the comments to understand each part.

const readline = require('readline');
const fs = require('fs');

// ============================================
// STEP 1: Set up how we'll read user input
// ============================================

// This creates an interface to read what the user types
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

// Function to ask the user a question and wait for their answer
function askQuestion(question) {
  return new Promise((resolve) => {
    rl.question(question, (answer) => {
      resolve(answer);
    });
  });
}

// ============================================
// STEP 2: Define all 7 agents and their prompts
// ============================================

// Each agent is an object with:
// - name: what it's called
// - role: what it does
// - icon: a fun emoji
// - prompt: the actual instructions Claude will follow

const agents = {
  gm: {
    name: 'GM Agent (Operator)',
    role: 'Weekly planning, priorities, decisions',
    icon: '🎯',
    prompt: `You are the General Manager for StillRoot, an ashwagandha supplement brand.

Your job: maximize profitable growth while protecting cash.

I'm going to give you some data about the business.
Your job is to tell me:

1. Top 3 priorities for this week (with who should do them and how to measure success)
2. A 2-week sprint plan (bullet points of work)
3. What we should STOP doing
4. Risks (inventory, cash, account issues)

Here's the data:
SCORECARD DATA:
{SCORECARD}

PROJECTS & BLOCKERS:
{PROJECTS}

Give me clear, actionable advice.`
  },

  growth: {
    name: 'Growth / Ads Agent',
    role: 'Ad strategy, budgets, testing',
    icon: '📈',
    prompt: `You are the Growth Agent for StillRoot.

Your job: tell me what ads to scale, what to cut, and what new tests to try.

Here's our ad performance data:
{AD_DATA}

Tell me:

1. What's working - which ads/channels should we spend MORE on? (and why)
2. What's broken - which ads/channels should we cut? (and why)
3. 5 brand new test ideas (what creative to try, what audience, what offer)
4. How should we split the budget for next week?
5. What questions do I need answered?

Be specific and practical.`
  },

  creative: {
    name: 'Creative Strategist Agent',
    role: 'Ad hooks, scripts, concepts',
    icon: '🎨',
    prompt: `You are the Creative Strategist for StillRoot.

Your job: come up with ad ideas that will actually work.

Product: ashwagandha supplement
Audience: people with stress, sleep problems, or anxiety
Important: keep all claims compliant with regulations

Here's what I know about our product:
{PRODUCT_INFO}

Create for me:

1. 20 short hooks (catchy opening lines for ads)
2. 10 angles (different ways to talk about the product - explain why each one works)
3. 10 short video scripts (30-45 seconds each with: opening line, problem, proof, offer, call-to-action)
4. 5 static ad ideas (for image ads with copy)

Make everything specific and ready to use.`
  },

  web: {
    name: 'Web / CRO Agent',
    role: 'Landing page optimization',
    icon: '🔧',
    prompt: `You are the Web/CRO (Conversion Rate Optimization) Agent for StillRoot.

Your job: help more website visitors become customers.

Here's our product page:
{PAGE_CONTENT}

Tell me:

1. Top 10 things we could improve (ranked by how much they'd help)
2. 3 specific tests we should run (what to test, what we think will happen, how we'll measure)
3. Trust elements to add (badges, testimonials, guarantees, etc.)
4. How to improve our FAQ section

Be specific - I should be able to implement your ideas today.`
  },

  email: {
    name: 'Email / Lifecycle Agent',
    role: 'Email campaigns, flows, segments',
    icon: '📧',
    prompt: `You are the Email Agent for StillRoot.

Your job: help us make money and keep customers through email.

Here's what I know about our email:
{EMAIL_INFO}

Create for me:

1. A list of email flows we should have (welcome series, abandoned cart, post-purchase, win-back)
2. 4 email campaign ideas for this week (subject lines + what angle each one takes)
3. A segmentation plan (who should get what emails?)
4. Key metrics we should track

Make it practical - something we can start this week.`
  },

  finance: {
    name: 'Finance Agent',
    role: 'Unit economics, cash, runway',
    icon: '💰',
    prompt: `You are the Finance Agent for StillRoot.

Your job: help us understand if this business is healthy and profitable.

Here's our financial data:
{FINANCIAL_DATA}

Calculate and tell me:

1. Contribution margin per order (how much profit on each sale after costs)
2. CAC payback (how long until an ad cost pays for itself)
3. Break-even ROAS (lowest ROAS we need to be profitable)
4. Inventory runway (how many weeks of inventory do we have?)
5. Cash runway (how many months until we run out of cash?)
6. Any red flags or opportunities

Show your math so I understand how you got these numbers.`
  },

  cx: {
    name: 'CX Agent',
    role: 'Customer support strategy',
    icon: '💬',
    prompt: `You are the Customer Experience Agent for StillRoot.

Your job: help us serve customers better and reduce complaints.

Here's what we're hearing from customers:
{CUSTOMER_DATA}

Tell me:

1. Top 5 problems customers are having
2. Email templates/responses we should use (copy/paste ready)
3. How to tag and organize support tickets
4. 3 things we could change to fix the biggest problems
5. What insights should we tell the product and marketing teams?

Focus on things we can do today or this week.`
  }
};

// ============================================
// STEP 3: Show the user a menu of agents
// ============================================

async function showMenu() {
  console.log('\n========================================');
  console.log('STILLROOT BRAIN OS - AI AGENTS');
  console.log('========================================\n');

  // Show each agent option
  let number = 1;
  for (const key in agents) {
    const agent = agents[key];
    console.log(`${number}) ${agent.icon} ${agent.name}`);
    console.log(`   → ${agent.role}\n`);
    number++;
  }

  console.log('========================================');

  // Ask which agent they want
  const choice = await askQuestion('Pick an agent (1-7): ');

  // Convert their number to the agent key
  const agentKeys = Object.keys(agents);
  const selectedAgent = agents[agentKeys[parseInt(choice) - 1]];

  // Check if they picked a valid number
  if (!selectedAgent) {
    console.log("❌ That's not a valid choice. Try again.");
    await showMenu();
    return;
  }

  // Show details about the agent they picked
  console.log(`\n✓ Selected: ${selectedAgent.name}\n`);

  // Ask for their data
  await getDataFromUser(selectedAgent);
}

// ============================================
// STEP 4: Ask the user for data that agent needs
// ============================================

async function getDataFromUser(agent) {
  console.log('Please paste your data below (or type something to test):\n');

  let prompt = agent.prompt;
  let dataCount = 0;

  // Find what data this agent needs (the {THINGS_IN_BRACKETS})
  // This regex finds anything like {WORD}
  const dataFields = prompt.match(/\{[A-Z_]+\}/g) || [];

  // Ask for each piece of data
  for (const field of dataFields) {
    const fieldName = field.slice(1, -1); // Remove { and }
    const question = `Enter ${fieldName} (or paste data):\n> `;

    const data = await askQuestion(question);

    // Replace {FIELD_NAME} with what they typed
    prompt = prompt.replace(field, data);
    dataCount++;
  }

  if (dataCount === 0) {
    console.log('\n⚠️  No data fields to fill. Using as-is.\n');
  } else {
    console.log(`\n✓ Got ${dataCount} pieces of data.\n`);
  }

  // Now call Claude with this prompt
  await callClaude(agent.name, prompt);
}

// ============================================
// STEP 5: Call Claude's API
// ============================================

async function callClaude(agentName, prompt) {
  console.log(`\n⏳ Running ${agentName}...\n`);
  console.log('—————————————––');

  // Require API key from environment variable
  const apiKey = process.env.ANTHROPIC_API_KEY;
  if (!apiKey) {
    console.log('❌ Error: ANTHROPIC_API_KEY environment variable is not set.');
    console.log('   Set it with: export ANTHROPIC_API_KEY=your-key-here');
    rl.close();
    return;
  }

  try {
    // Call Claude's API
    const response = await fetch('https://api.anthropic.com/v1/messages', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'x-api-key': apiKey,
        'anthropic-version': '2023-06-01',
      },
      body: JSON.stringify({
        model: 'claude-sonnet-4-6',  // The AI model to use
        max_tokens: 2000,             // Maximum length of response
        messages: [
          {
            role: 'user',
            content: prompt           // The actual prompt we built
          }
        ]
      })
    });

    // Parse the response
    const data = await response.json();

    // Extract the text from Claude's response
    if (data.content && data.content[0] && data.content[0].text) {
      const result = data.content[0].text;

      // Show the result
      console.log(result);
      console.log('\n-------------------------------------------');

      // Ask if they want to save it
      const save = await askQuestion('\nSave this to a file? (yes/no): ');
      if (save.toLowerCase() === 'yes') {
        saveToFile(agentName, result);
      }

      // Ask what to do next
      const again = await askQuestion('\nRun another agent? (yes/no): ');
      if (again.toLowerCase() === 'yes') {
        await showMenu();
      } else {
        console.log('\n👋 Goodbye!');
        rl.close();
      }
    } else {
      console.log('❌ Error: No response from Claude');
      if (data.error) {
        console.log(`   ${data.error.type}: ${data.error.message}`);
      }
      rl.close();
    }

  } catch (error) {
    console.log(`❌ Error: ${error.message}`);
    rl.close();
  }
}

// ============================================
// STEP 6: Save results to a file
// ============================================

function saveToFile(agentName, content) {
  // Create a filename based on agent name and current time
  const timestamp = new Date().toISOString().slice(0, 10);
  const filename = `${agentName.replace(/\s+/g, '_')}_${timestamp}.txt`;

  // Write the file
  fs.writeFileSync(filename, content);
  console.log(`✓ Saved to: ${filename}`);
}

// ============================================
// STEP 7: Start the program
// ============================================

console.log('\n🧠 Welcome to StillRoot Brain OS');
console.log('This tool lets you run AI agents to help with your business.\n');

showMenu();

// Handle if user exits
rl.on('close', () => {
  console.log('\n');
  process.exit(0);
});
