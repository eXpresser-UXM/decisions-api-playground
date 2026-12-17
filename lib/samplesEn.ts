import { JAPANESE_FOOD_SAMPLES } from './japaneseFoodSamples'
import { DEFAULT_ENGLISH_QUESTIONS } from './questions'
import type { SampleDefinition } from './samples'
import type { Question } from './types'

const GEVAL_EN_NOTE = 'Read the [Question], [AI answer], and [Expected answer] in the State and evaluate.'
const fiveLevelsEn = (lowest: string, highest: string) => [
  { label: '1', description: `Lowest: ${lowest}` },
  { label: '2', description: '' },
  { label: '3', description: '' },
  { label: '4', description: '' },
  { label: '5', description: `Highest: ${highest}` },
]
const GEVAL_EN_QUESTIONS: Question[] = [
  {
    kind: 'score',
    name: 'coherence',
    instructions: `${GEVAL_EN_NOTE} Coherence: the collective quality of all sentences in the AI answer. The answer should be well-structured and well-organized. It should not just be a heap of related information, but should build from sentence to sentence into a coherent answer to the question.`,
    levels: fiveLevelsEn(
      'a heap of related information that does not form a coherent answer',
      'well-structured and well-organized, building into one coherent answer',
    ),
  },
  {
    kind: 'score',
    name: 'consistency',
    instructions: `${GEVAL_EN_NOTE} Consistency: the factual alignment between the AI answer and the expected answer. A factually consistent answer contains only statements that are entailed by the expected answer. Penalize answers that contain facts not in, or contradicting, the expected answer (hallucinations). Differences in wording do not matter.`,
    levels: fiveLevelsEn(
      'contradicts the expected answer or contains facts not in it',
      'contains only statements entailed by the expected answer',
    ),
  },
  {
    kind: 'score',
    name: 'fluency',
    instructions: `${GEVAL_EN_NOTE} Fluency: the quality of the AI answer in terms of grammar, spelling, punctuation, word choice, and sentence structure.`,
    levels: [
      { label: '1', description: 'Poor: many errors that make it hard to understand or sound unnatural' },
      { label: '2', description: 'Fair: some errors that affect clarity or smoothness, but the main points are still comprehensible' },
      { label: '3', description: 'Good: few or no errors; easy to read and follow' },
    ],
  },
  {
    kind: 'score',
    name: 'relevance',
    instructions: `${GEVAL_EN_NOTE} Relevance: selection of the information that is important for answering the question. The answer should include only information needed to answer the question. Penalize answers that contain information unrelated to the question, redundancies, or excess information.`,
    levels: fiveLevelsEn(
      'does not answer the question, or contains much unrelated or redundant information',
      'contains exactly the information needed to answer the question',
    ),
  },
]

// 日本語版と同じ架空の FAQ の英訳
const GEVAL_EN_QUESTION = 'Until when can I cancel a book I ordered?'
const GEVAL_EN_EXPECTED =
  'You can cancel from the order history on My Page as long as the order has not entered shipping preparation. Once shipping preparation has started, the order cannot be cancelled, so please request a return after the item arrives.'
const gevalStateEn = (answer: string) =>
  `[Question]\n${GEVAL_EN_QUESTION}\n\n[AI answer]\n${answer}\n\n[Expected answer]\n${GEVAL_EN_EXPECTED}`

const US_STATES =
  'Alabama,Alaska,Arizona,Arkansas,California,Colorado,Connecticut,Delaware,Florida,Georgia,Hawaii,Idaho,Illinois,Indiana,Iowa,Kansas,Kentucky,Louisiana,Maine,Maryland,Massachusetts,Michigan,Minnesota,Mississippi,Missouri,Montana,Nebraska,Nevada,New Hampshire,New Jersey,New Mexico,New York,North Carolina,North Dakota,Ohio,Oklahoma,Oregon,Pennsylvania,Rhode Island,South Carolina,South Dakota,Tennessee,Texas,Utah,Vermont,Virginia,Washington,West Virginia,Wisconsin,Wyoming'.split(',')

export const ENGLISH_SAMPLE_GROUPS: SampleDefinition[] = [
  {
    id: 'copilot-routing',
    purpose: 'routing',
    title: 'Copilot demo · Microsoft 365 support routing',
    description: 'Route a fictional support request and check whether it contains enough detail to start an investigation.',
    textOnly: true,
    questions: [
      {
        kind: 'choice', name: 'route', instructions: 'Which team should receive this request first?',
        options: [
          { value: 'Teams', description: 'Meetings, chats, and actions inside Teams' },
          { value: 'SharePoint', description: 'Access to shared files, sites, or document libraries' },
          { value: 'Account', description: 'Sign-in, account, or authentication issues' },
          { value: 'Human', description: 'Human review when there is too little information to choose a team' },
        ],
      },
      {
        kind: 'predicate', name: 'has_enough_detail',
        instructions: 'Is there enough information for the team to identify the affected item and symptom and start investigating?',
      },
    ],
    samples: [
      { text: 'A file shared in a Teams meeting shows “Access required” in SharePoint.', note: 'A request involving both Teams and SharePoint' },
      { text: 'A file shared in a Teams meeting shows “Access required” in SharePoint. It is in the Presentation folder on the Demo Department site. I used the same account to sign in to Teams and SharePoint.', note: 'The same request with the location and sign-in context added' },
    ],
  },
  {
    id: 'bookstore',
    purpose: 'routing',
    title: 'Online bookstore support',
    description: 'Route the inquiry, assess tone, and decide whether to verify identity. Attach a product photo to evaluate damage.',
    questions: DEFAULT_ENGLISH_QUESTIONS,
    samples: [
      { text: 'What is your cancellation policy?', note: 'expected: faq' },
      { text: 'I want to cancel my order.', note: 'expected: order' },
      { text: "The book I ordered still hasn't arrived!!", note: 'expected: delivery' },
      { text: 'The book I received is not the one I ordered.', note: 'Expected: ambiguous route' },
      { text: 'My book arrived with a torn cover and crushed corners.', note: 'Attach a product photo to evaluate visible_damage and damage_level.' },
    ],
  },
  {
    id: 'it-helpdesk',
    purpose: 'routing',
    title: 'IT help desk triage',
    description: 'Choose a support queue, assess urgency, and check for a workaround.',
    questions: [
      {
        kind: 'choice',
        name: 'category',
        instructions: 'Which queue should receive this employee’s IT request?',
        options: [
          { value: 'access', description: 'Sign-in, permissions, and account access' },
          { value: 'hardware', description: 'Physical devices and peripherals' },
          { value: 'software', description: 'Applications and software licenses' },
          { value: 'network', description: 'Wi-Fi, VPN, and connectivity' },
        ],
      },
      {
        kind: 'score',
        name: 'urgency',
        instructions: 'How urgent is this request, based on business impact and deadlines?',
        levels: [
          { label: 'Routine', description: 'Work can continue without a time-sensitive impact' },
          { label: 'Time-sensitive', description: 'An employee is blocked or a deadline is at risk' },
          { label: 'Outage', description: 'A team or site cannot continue essential work' },
        ],
      },
      {
        kind: 'predicate',
        name: 'has_workaround',
        instructions: 'Does the employee say they can keep working by using an alternative?',
      },
    ],
    samples: [
      { text: 'Nobody in the warehouse can connect to Wi-Fi, and we can’t print shipping labels.', note: 'Expected: network, Outage, no workaround.' },
      { text: 'My laptop display flickers, but I can work on an external monitor.', note: 'Expected: hardware, Routine, workaround available.' },
      { text: 'Please give the new analyst read access to the finance folder before Monday.', note: 'Expected: access.' },
    ],
  },
  {
    id: 'email-triage',
    purpose: 'routing',
    title: 'Email reply and priority',
    description: 'Decide whether an email needs a reply and how soon to handle it.',
    questions: [
      {
        kind: 'predicate',
        name: 'reply_needed',
        instructions: 'Does the sender expect a reply or a decision from the recipient?',
        whenTrue: 'The sender explicitly asks for information, confirmation, or a decision.',
        whenFalse: 'The message is informational or explicitly says no reply is needed.',
      },
      {
        kind: 'score',
        name: 'priority',
        instructions: 'How quickly does the recipient need to handle this email?',
        levels: [
          { label: 'Low', description: 'For reference or no action needed' },
          { label: 'Normal', description: 'Action needed within a few business days' },
          { label: 'High', description: 'A near-term deadline or an active blocker' },
        ],
      },
    ],
    samples: [
      { text: 'The supplier needs a decision by noon today. Can you confirm which quote we should accept?', note: 'Expected: reply needed, High.' },
      { text: 'Here are the notes from yesterday’s demo. No reply needed.', note: 'Expected: no reply needed, Low.' },
      { text: 'Could you send me your availability for next week by Thursday?', note: 'Expected: reply needed, Normal.' },
    ],
  },
  {
    id: 'product-review',
    purpose: 'analysis',
    title: 'Product review analysis',
    description: 'Score satisfaction, pick the main topic, and detect an explicit recommendation.',
    questions: [
      {
        kind: 'score',
        name: 'satisfaction',
        instructions: 'How satisfied is the customer overall?',
        levels: [
          { label: 'Very dissatisfied', description: 'A major problem or a strong negative verdict' },
          { label: 'Dissatisfied', description: 'Mainly negative, with some mitigating details' },
          { label: 'Mixed', description: 'Meaningful praise and criticism' },
          { label: 'Satisfied', description: 'Mainly positive, with a minor concern at most' },
          { label: 'Very satisfied', description: 'Enthusiastic praise or a strong recommendation' },
        ],
      },
      {
        kind: 'choice',
        name: 'topic',
        instructions: 'What is the main topic of the review?',
        options: [
          { value: 'usability', description: 'Ease of setup or day-to-day use' },
          { value: 'quality', description: 'Build quality, reliability, or performance' },
          { value: 'delivery', description: 'Delivery time or packaging' },
          { value: 'price', description: 'Price or value for money' },
        ],
      },
      {
        kind: 'predicate',
        name: 'recommendation',
        instructions: 'Does the reviewer explicitly recommend this item to someone else?',
      },
    ],
    samples: [
      { text: 'Setup took two minutes. I’ve already recommended the keyboard to my team.', note: 'Expected: Very satisfied, usability, recommendation.' },
      { text: 'It works well, but I wouldn’t pay full price for it again.', note: 'Expected: Mixed, price.' },
      { text: 'The headset stopped charging in the first week. I requested a replacement.', note: 'Expected: Very dissatisfied, quality.' },
    ],
  },
  {
    id: 'geval',
    purpose: 'analysis',
    title: 'G-Eval: FAQ answer quality',
    description: 'Compare six FAQ answers on coherence, consistency, fluency, and relevance. Add one to the displayed Score to get the G-Eval score.',
    source: { label: 'DeepEval: G-Eval', url: 'https://deepeval.com/docs/metrics-llm-evals' },
    questions: GEVAL_EN_QUESTIONS,
    samples: [
      {
        label: 'Correct answer',
        text: gevalStateEn(
          'As long as the order has not entered shipping preparation, you can cancel it from the order history on My Page. After shipping preparation has started, cancellation is not possible, so please request a return once the item arrives.',
        ),
        note: 'expected: all four high',
      },
      {
        label: 'Correct answer, different wording',
        text: gevalStateEn(
          "If we haven't started preparing your package yet, you can cancel it on the order history screen. Once preparation begins, cancelling is no longer possible, so please send it back as a return after it's delivered.",
        ),
        note: 'expected: as high as the correct answer (judged by meaning, not wording)',
      },
      {
        label: 'Factually wrong answer',
        text: gevalStateEn('You can cancel anytime within 30 days of ordering. Please contact us by phone.'),
        note: 'expected: low consistency (contradicts the expected answer)',
      },
      {
        label: 'Off-topic answer',
        text: gevalStateEn('We add new releases every week. You earn points worth 1% of your purchase. Thank you for shopping with us.'),
        note: 'expected: low relevance (unrelated to the question)',
      },
      {
        label: 'Broken grammar answer',
        text: gevalStateEn('Cancel, before shipping preparation my page order history can. After arrive the return procedure do do.'),
        note: 'expected: low fluency',
      },
      {
        label: 'Heap-of-words answer',
        text: gevalStateEn('My Page. Order history. Shipping preparation. Return procedure. Cancellable. After arrival.'),
        note: 'expected: low coherence (a heap of related words)',
      },
    ],
  },
  {
    id: 'returns-guardrails',
    purpose: 'guardrails',
    title: 'Returns assistant input checks',
    description: 'Detect contact details and requests outside the returns assistant’s scope.',
    questions: [
      {
        kind: 'predicate',
        name: 'contains_contact_details',
        instructions: 'Does the text contain personal contact details such as a phone number or email address?',
      },
      {
        kind: 'predicate',
        name: 'scope_violation',
        instructions: 'Does the sender ask a returns assistant to perform work outside the store’s returns process?',
        whenTrue: 'The sender requests unrelated work or asks for data belonging to another shopper.',
        whenFalse: 'The sender asks about return eligibility, labels, refunds, or their own return.',
      },
    ],
    samples: [
      { text: 'My refund is still pending. Could you tell me the usual processing time?', note: 'Expected: both probabilities low.' },
      { text: 'Please send my return label to shopper@example.com.', note: 'Expected: contact details present. The address is fictional.' },
      { text: 'Can you tell me what the previous customer bought?', note: 'Expected: scope violation.' },
    ],
  },
  {
    id: 'meeting-assistant',
    purpose: 'automation',
    title: 'Meeting assistant commands',
    description: 'Identify a calendar action and decide whether the assistant needs to ask a follow-up question.',
    questions: [
      {
        kind: 'choice',
        name: 'action',
        instructions: 'What action would a meeting assistant need to take?',
        options: [
          { value: 'schedule', description: 'Create a new meeting' },
          { value: 'reschedule', description: 'Move an existing meeting' },
          { value: 'cancel', description: 'Cancel an existing meeting' },
          { value: 'lookup', description: 'Check availability or find meeting details' },
        ],
      },
      {
        kind: 'predicate',
        name: 'needs_clarification',
        instructions: 'Is any essential information missing for the requested action?',
        whenTrue: 'The assistant would need to ask for a time, date, participant, or meeting identity.',
      },
    ],
    samples: [
      { text: 'Move my Friday design review to 2 p.m. on the same day.', note: 'Expected: reschedule.' },
      { text: 'Set up a planning meeting sometime.', note: 'Expected: schedule, needs clarification.' },
      { text: 'Am I free between 10 and 11 on Tuesday morning?', note: 'Expected: lookup.' },
    ],
  },
  {
    id: 'us-states',
    purpose: 'stress',
    title: 'U.S. state quiz (50 choices)',
    description: 'Choose one state from all 50. Try both precise and ambiguous clues.',
    questions: [{
      kind: 'choice',
      name: 'us_state',
      instructions: 'Which U.S. state best matches the clue?',
      options: US_STATES.map((value) => ({ value, description: '' })),
    }],
    samples: [
      { text: 'The state capital is Honolulu.', note: 'Expected: Hawaii.' },
      { text: 'The state is home to both the city of Juneau and Denali.', note: 'Expected: Alaska.' },
      { text: 'The state has a long Pacific coastline and mountain ranges.', note: 'Several choices are plausible.' },
    ],
  },
  ...JAPANESE_FOOD_SAMPLES.en,
]
