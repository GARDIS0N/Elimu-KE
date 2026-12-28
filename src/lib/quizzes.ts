/* Assessment bank. Questions link to learning areas to power weak-area revision. */

import type {
  Accent,
  DragDropQuestion,
  FillBlankQuestion,
  LevelId,
  MatchingQuestion,
  McqQuestion,
  Question,
  Quiz,
  ShortAnswerQuestion,
  TrueFalseQuestion,
} from './types'

type Raw<Q> = Omit<Q, 'id' | 'areaId'>

type RawQuestion =
  | Raw<McqQuestion>
  | Raw<TrueFalseQuestion>
  | Raw<FillBlankQuestion>
  | Raw<ShortAnswerQuestion>
  | Raw<MatchingQuestion>
  | Raw<DragDropQuestion>

interface QuizMeta {
  id: string
  title: string
  description: string
  areaId: string
  gradeId: string
  levelId: LevelId
  accent: Accent
  icon: string
  difficulty: Quiz['difficulty']
  estimatedMin: number
}

function buildQuiz(meta: QuizMeta, questions: RawQuestion[]): Quiz {
  return {
    ...meta,
    questions: questions.map((question, index) => ({
      ...question,
      id: `${meta.id}-q${index + 1}`,
      areaId: meta.areaId,
    })) as Question[],
  }
}

export const QUIZZES: Quiz[] = [
  buildQuiz(
    {
      id: 'g1-math-fun',
      title: 'Counting and Adding to 20',
      description: 'Practise counting, number order and sorting even and odd numbers.',
      areaId: 'g1-math',
      gradeId: 'g1',
      levelId: 'primary',
      accent: 'forest',
      icon: 'Calculator',
      difficulty: 'Starter',
      estimatedMin: 5,
    },
    [
      {
        type: 'mcq',
        prompt: 'Which number comes just after 9?',
        options: ['8', '9', '10', '11'],
        correctIndex: 2,
        explanation: 'Counting on from 9 gives 10. Numbers go 8, 9, 10, 11.',
      },
      {
        type: 'mcq',
        prompt: 'How many apples are in the picture?',
        imageUrl: '/images/questions/apples.svg',
        imageAlt: 'Three apples arranged in a row',
        options: ['2', '3', '4', '5'],
        correctIndex: 1,
        explanation: 'Count each apple: 1, 2, 3. There are 3 apples.',
      },
      {
        type: 'true_false',
        prompt: '8 is greater than 12.',
        answer: false,
        explanation: '8 comes before 12 on the number line, so 8 is less than 12.',
      },
      {
        type: 'fill_blank',
        prompt: '5 + 4 = ___',
        accepted: ['9'],
        explanation: 'Start at 5 and count on four: 6, 7, 8, 9.',
      },
      {
        type: 'mcq',
        prompt: 'Which shape has 3 sides?',
        options: ['Circle', 'Triangle', 'Square', 'Rectangle'],
        correctIndex: 1,
        explanation: 'A triangle has 3 sides and 3 corners.',
      },
      {
        type: 'drag_drop',
        prompt: 'Sort the numbers into even and odd.',
        bins: [
          { id: 'even', label: 'Even' },
          { id: 'odd', label: 'Odd' },
        ],
        items: [
          { id: 'i1', label: '6', binId: 'even' },
          { id: 'i2', label: '7', binId: 'odd' },
          { id: 'i3', label: '10', binId: 'even' },
          { id: 'i4', label: '11', binId: 'odd' },
        ],
        explanation: 'Even numbers can be shared equally into 2 groups: 6 and 10. Odd numbers leave one over: 7 and 11.',
      },
    ],
  ),

  buildQuiz(
    {
      id: 'g4-fractions',
      title: 'Fractions in Everyday Life',
      description: 'Compare fractions, add them and match them with decimals.',
      areaId: 'g4-math',
      gradeId: 'g4',
      levelId: 'primary',
      accent: 'forest',
      icon: 'Calculator',
      difficulty: 'Growing',
      estimatedMin: 8,
    },
    [
      {
        type: 'mcq',
        prompt: 'Which fraction is equal to one half?',
        options: ['2/4', '1/3', '3/5', '1/4'],
        correctIndex: 0,
        explanation: '2/4 simplifies to 1/2 because both numbers can be divided by 2.',
      },
      {
        type: 'fill_blank',
        prompt: '2/5 + 1/5 = ___ (write your answer as a fraction)',
        accepted: ['3/5', 'three fifths'],
        explanation: 'The denominators are the same, so add the numerators: 2 + 1 = 3. The answer is 3/5.',
      },
      {
        type: 'true_false',
        prompt: '3/4 is greater than 1/2.',
        answer: true,
        explanation: '1/2 is the same as 2/4. Since 3/4 is greater than 2/4, 3/4 is greater than 1/2.',
      },
      {
        type: 'matching',
        prompt: 'Match each fraction to its decimal.',
        pairs: [
          { left: '1/2', right: '0.5' },
          { left: '1/4', right: '0.25' },
          { left: '3/4', right: '0.75' },
          { left: '1/5', right: '0.2' },
        ],
        explanation: 'Divide the numerator by the denominator: 1 ÷ 2 = 0.5, 1 ÷ 4 = 0.25, 3 ÷ 4 = 0.75, 1 ÷ 5 = 0.2.',
      },
      {
        type: 'short_answer',
        prompt: 'Use division to find half of 12 sweets. Write the division statement and the answer.',
        modelAnswer: '12 ÷ 2 = 6, so half of 12 sweets is 6 sweets.',
        keywords: ['12', '2', '6'],
        explanation: 'Half means sharing equally into 2 groups: 12 ÷ 2 = 6.',
      },
      {
        type: 'drag_drop',
        prompt: 'Sort each fraction: is it less than 1 or greater than 1?',
        bins: [
          { id: 'less', label: 'Less than 1' },
          { id: 'greater', label: 'Greater than 1' },
        ],
        items: [
          { id: 'f1', label: '1/2', binId: 'less' },
          { id: 'f2', label: '3/4', binId: 'less' },
          { id: 'f3', label: '5/3', binId: 'greater' },
          { id: 'f4', label: '9/4', binId: 'greater' },
        ],
        explanation: 'When the numerator is smaller than the denominator the fraction is less than 1. When it is larger, the fraction is greater than 1.',
      },
      {
        type: 'mcq',
        prompt: 'Ama had 1/2 of a cake and ate 1/4 of the cake. How much cake is left?',
        options: ['1/4', '1/2', '3/4', '1/3'],
        correctIndex: 0,
        explanation: '1/2 = 2/4. After eating 1/4, 2/4 − 1/4 = 1/4 is left.',
      },
    ],
  ),

  buildQuiz(
    {
      id: 'g5-photosynthesis',
      title: 'How Plants Make Food',
      description: 'Photosynthesis, its requirements and the part of the plant that makes food.',
      areaId: 'g5-science',
      gradeId: 'g5',
      levelId: 'primary',
      accent: 'teal',
      icon: 'FlaskConical',
      difficulty: 'Growing',
      estimatedMin: 8,
    },
    [
      {
        type: 'mcq',
        prompt: 'Which gas do green plants take in to make food?',
        options: ['Carbon dioxide', 'Oxygen', 'Nitrogen', 'Hydrogen'],
        correctIndex: 0,
        explanation: 'Plants take in carbon dioxide through small openings in their leaves called stomata.',
      },
      {
        type: 'fill_blank',
        prompt: 'Plants make food using light energy from the ___.',
        accepted: ['sun', 'sunlight'],
        explanation: 'The sun provides the light energy that plants trap during photosynthesis.',
      },
      {
        type: 'true_false',
        prompt: 'Green plants make their own food in a process called photosynthesis.',
        answer: true,
        explanation: 'Photosynthesis is the process green plants use to make food from carbon dioxide and water using light energy.',
      },
      {
        type: 'matching',
        prompt: 'Match each item with what it does in photosynthesis.',
        pairs: [
          { left: 'Water', right: 'Absorbed by the roots' },
          { left: 'Carbon dioxide', right: 'Enters through the stomata' },
          { left: 'Sunlight', right: 'Provides energy' },
          { left: 'Chlorophyll', right: 'Traps light energy' },
        ],
        explanation: 'Roots absorb water, leaves take in carbon dioxide, sunlight supplies energy and chlorophyll traps the light.',
      },
      {
        type: 'short_answer',
        prompt: 'Name the gas and the liquid a plant needs for photosynthesis. Use the words carbon dioxide and water in your answer.',
        modelAnswer: 'A plant needs carbon dioxide gas and water.',
        keywords: ['carbon dioxide', 'water'],
        explanation: 'Carbon dioxide enters through the leaves and water is absorbed by the roots.',
      },
    ],
  ),

  buildQuiz(
    {
      id: 'g4-kiswahili',
      title: 'Kiswahili: Salamu na Msamiati',
      description: 'Jaribu ujuzi wako wa salamu, msamiati na kujitambulisha.',
      areaId: 'g4-kiswahili',
      gradeId: 'g4',
      levelId: 'primary',
      accent: 'orange',
      icon: 'Languages',
      difficulty: 'Starter',
      estimatedMin: 6,
    },
    [
      {
        type: 'mcq',
        prompt: 'Maana ya neno "rafiki" ni nini?',
        options: ['Adui', 'Mtu unayemfahamu na kumpenda', 'Mgeni', 'Mwalimu'],
        correctIndex: 1,
        explanation: 'Rafiki ni mtu unayemfahamu, unayempenda na unayeshirikiana naye.',
      },
      {
        type: 'matching',
        prompt: 'Oanisha neno la Kiswahili na maana yake kwa Kiingereza.',
        pairs: [
          { left: 'Shule', right: 'School' },
          { left: 'Mwalimu', right: 'Teacher' },
          { left: 'Kitabu', right: 'Book' },
          { left: 'Mtoto', right: 'Child' },
        ],
        explanation: 'Shule = School, Mwalimu = Teacher, Kitabu = Book, Mtoto = Child.',
      },
      {
        type: 'fill_blank',
        prompt: '"Jina langu ni Amina." Neno "langu" linamaanisha ___ (kwa Kiingereza).',
        accepted: ['my'],
        explanation: '"Langu" ni kiwakilishi cha umiliki kinachomaanisha "my".',
      },
      {
        type: 'true_false',
        prompt: '"Habari yako?" ni salamu.',
        answer: true,
        explanation: 'Ndiyo. "Habari yako?" ni salamu tunayotumia tunapokutana na mtu.',
      },
      {
        type: 'mcq',
        prompt: 'Unasemaje "thank you" kwa Kiswahili?',
        options: ['Karibu', 'Asante', 'Pole', 'Samahani'],
        correctIndex: 1,
        explanation: '"Asante" inamaanisha "thank you".',
      },
      {
        type: 'short_answer',
        prompt: 'Andika sentensi moja ya kujitambulisha kwa Kiswahili. Anza kwa maneno "Jina langu".',
        modelAnswer: 'Jina langu ni Amina. / Jina langu ni Brian.',
        keywords: ['jina langu'],
        explanation: 'Sentensi kama "Jina langu ni Amina" inamtambulisha mtu kwa jina lake.',
      },
    ],
  ),

  buildQuiz(
    {
      id: 'g7-math-algebra',
      title: 'Algebra: Expressions and Equations',
      description: 'Simplify expressions, solve equations, work with ratio and probability.',
      areaId: 'g7-math',
      gradeId: 'g7',
      levelId: 'junior',
      accent: 'forest',
      icon: 'Calculator',
      difficulty: 'Growing',
      estimatedMin: 10,
    },
    [
      {
        type: 'mcq',
        prompt: 'Simplify 3a + 4b + 2a − b.',
        options: ['5a + 3b', '5a + 5b', '3a + 3b', '9a − b'],
        correctIndex: 0,
        explanation: 'Collect like terms: 3a + 2a = 5a and 4b − b = 3b, giving 5a + 3b.',
      },
      {
        type: 'fill_blank',
        prompt: 'Solve 2x + 3 = 11. x = ___',
        accepted: ['4', 'x = 4', 'x=4'],
        explanation: 'Subtract 3 from both sides: 2x = 8. Divide by 2: x = 4. Check: 2(4) + 3 = 11.',
      },
      {
        type: 'mcq',
        prompt: 'What is −5 + 8?',
        options: ['−13', '−3', '3', '13'],
        correctIndex: 2,
        explanation: 'Start at −5 and move 8 steps to the right on a number line: −4, −3, −2, −1, 0, 1, 2, 3. The answer is 3.',
      },
      {
        type: 'true_false',
        prompt: 'The angles inside a triangle add up to 360°.',
        answer: false,
        explanation: 'The angles of a triangle add up to 180°. It is the angles of a quadrilateral that add up to 360°.',
      },
      {
        type: 'matching',
        prompt: 'Match each percentage to its decimal.',
        pairs: [
          { left: '25%', right: '0.25' },
          { left: '50%', right: '0.5' },
          { left: '75%', right: '0.75' },
          { left: '20%', right: '0.2' },
        ],
        explanation: 'Divide by 100: 25% = 0.25, 50% = 0.5, 75% = 0.75 and 20% = 0.2.',
      },
      {
        type: 'short_answer',
        prompt: 'A pen costs x shillings. Three pens cost 90 shillings. Write the equation and solve for x.',
        modelAnswer: '3x = 90, so x = 30. Each pen costs 30 shillings.',
        keywords: ['90', '30'],
        explanation: 'Three pens cost 3x = 90. Dividing both sides by 3 gives x = 30 shillings.',
      },
      {
        type: 'drag_drop',
        prompt: 'Sort each expression by the simplified result.',
        bins: [
          { id: '5a', label: 'Simplifies to 5a' },
          { id: '5b', label: 'Simplifies to 5b' },
        ],
        items: [
          { id: 'e1', label: '2a + 3a', binId: '5a' },
          { id: 'e2', label: '7a − 2a', binId: '5a' },
          { id: 'e3', label: '3b + 2b', binId: '5b' },
          { id: 'e4', label: '8b − 3b', binId: '5b' },
        ],
        explanation: 'Combine only like terms: 2a + 3a = 7a − 2a = 5a and 3b + 2b = 8b − 3b = 5b.',
      },
      {
        type: 'fill_blank',
        prompt: '600 shillings is shared in the ratio 2:1. The larger share is ___ shillings.',
        accepted: ['400', 'sh 400', '400 shillings'],
        explanation: 'Total parts = 2 + 1 = 3. One part = 600 ÷ 3 = 200. The larger share is 2 × 200 = 400 shillings.',
      },
      {
        type: 'mcq',
        prompt: 'A fair coin is tossed once. What is the probability of getting a head?',
        options: ['1/2', '1/3', '1/4', '1'],
        correctIndex: 0,
        explanation: 'There are 2 equally likely outcomes (head, tail) and 1 favourable outcome (head), so the probability is 1/2.',
      },
    ],
  ),

  buildQuiz(
    {
      id: 'g7-intscience-cells',
      title: 'Cells and Ecosystems',
      description: 'Cell structure, food chains and the living environment.',
      areaId: 'g7-intscience',
      gradeId: 'g7',
      levelId: 'junior',
      accent: 'teal',
      icon: 'FlaskConical',
      difficulty: 'Growing',
      estimatedMin: 8,
    },
    [
      {
        type: 'mcq',
        prompt: 'Which part of the cell controls its activities?',
        options: ['Cell membrane', 'Nucleus', 'Cytoplasm', 'Cell wall'],
        correctIndex: 1,
        explanation: 'The nucleus contains genetic material and controls the activities of the cell.',
      },
      {
        type: 'mcq',
        prompt: 'In the plant cell diagram, which part traps light energy for photosynthesis?',
        imageUrl: '/images/questions/plant-cell.svg',
        imageAlt: 'Diagram of a plant cell with four parts labelled A, B, C and D',
        options: ['A', 'B', 'C', 'D'],
        correctIndex: 0,
        explanation: 'A points to the chloroplasts, which contain chlorophyll and trap light energy for photosynthesis.',
      },
      {
        type: 'true_false',
        prompt: 'Plant cells have a cell wall that animal cells do not have.',
        answer: true,
        explanation: 'Plant cells have a rigid cellulose cell wall that gives them shape. Animal cells only have a cell membrane.',
      },
      {
        type: 'fill_blank',
        prompt: 'The basic unit of life is the ___.',
        accepted: ['cell'],
        explanation: 'All living things are made of one or more cells. The cell is the basic unit of life.',
      },
      {
        type: 'matching',
        prompt: 'Match each organelle to its function.',
        pairs: [
          { left: 'Nucleus', right: 'Controls cell activities' },
          { left: 'Mitochondrion', right: 'Releases energy from food' },
          { left: 'Chloroplast', right: 'Traps light for making food' },
          { left: 'Cell membrane', right: 'Controls what enters and leaves the cell' },
        ],
        explanation: 'Each organelle has a specialised job: control (nucleus), energy release (mitochondrion), photosynthesis (chloroplast) and boundary control (cell membrane).',
      },
      {
        type: 'drag_drop',
        prompt: 'Sort each organism as a producer or a consumer.',
        bins: [
          { id: 'producer', label: 'Producer' },
          { id: 'consumer', label: 'Consumer' },
        ],
        items: [
          { id: 'o1', label: 'Maize plant', binId: 'producer' },
          { id: 'o2', label: 'Grass', binId: 'producer' },
          { id: 'o3', label: 'Goat', binId: 'consumer' },
          { id: 'o4', label: 'Lion', binId: 'consumer' },
        ],
        explanation: 'Producers such as grass and maize make their own food. Consumers such as goats and lions feed on other organisms.',
      },
      {
        type: 'short_answer',
        prompt: 'Give one reason why every food chain starts with a green plant. Mention food and sunlight in your answer.',
        modelAnswer: 'Green plants make their own food using sunlight, so they supply energy to every other organism in the food chain.',
        keywords: ['food', 'sunlight'],
        explanation: 'Producers make food using sunlight. All other organisms depend on that food for energy.',
      },
    ],
  ),

  buildQuiz(
    {
      id: 'g7-pretech-safety',
      title: 'Workshop Safety and Enterprise',
      description: 'Hand tools, protective equipment and simple business records.',
      areaId: 'g7-pretech',
      gradeId: 'g7',
      levelId: 'junior',
      accent: 'amber',
      icon: 'Wrench',
      difficulty: 'Starter',
      estimatedMin: 8,
    },
    [
      {
        type: 'mcq',
        prompt: 'Which tool is used to drive screws?',
        options: ['Hammer', 'Screwdriver', 'Hacksaw', 'Try square'],
        correctIndex: 1,
        explanation: 'A screwdriver fits into the head of a screw and turns it. A hammer is for nails.',
      },
      {
        type: 'true_false',
        prompt: 'Goggles protect your eyes from dust and flying particles.',
        answer: true,
        explanation: 'Goggles are personal protective equipment for the eyes and should be worn when cutting, drilling or hammering.',
      },
      {
        type: 'matching',
        prompt: 'Match each tool to its main use.',
        pairs: [
          { left: 'Hammer', right: 'Driving nails' },
          { left: 'Hacksaw', right: 'Cutting metal' },
          { left: 'Try square', right: 'Checking right angles' },
          { left: 'Measuring tape', right: 'Measuring length' },
        ],
        explanation: 'Each hand tool has a special job and is designed to make that job safer and more accurate.',
      },
      {
        type: 'drag_drop',
        prompt: 'Sort each item: is it personal protective equipment (PPE) or a tool?',
        bins: [
          { id: 'ppe', label: 'PPE' },
          { id: 'tool', label: 'Tool' },
        ],
        items: [
          { id: 't1', label: 'Apron', binId: 'ppe' },
          { id: 't2', label: 'Safety goggles', binId: 'ppe' },
          { id: 't3', label: 'Hammer', binId: 'tool' },
          { id: 't4', label: 'Chisel', binId: 'tool' },
        ],
        explanation: 'PPE is worn to protect the body. Tools are used to do the work.',
      },
      {
        type: 'short_answer',
        prompt: 'A shop sells an item for 150 shillings. The item cost 100 shillings. Calculate the profit and show your working.',
        modelAnswer: 'Profit = selling price − cost price = 150 − 100 = 50 shillings.',
        keywords: ['150', '100', '50'],
        explanation: 'Profit is the selling price minus the cost price: 150 − 100 = 50 shillings.',
      },
      {
        type: 'fill_blank',
        prompt: 'Income minus expenditure equals your ___.',
        accepted: ['balance', 'net income', 'surplus', 'savings', 'profit'],
        explanation: 'The money left after subtracting what you spent from what you received is your balance, surplus or savings.',
      },
      {
        type: 'mcq',
        prompt: 'Which material is best for a waterproof apron?',
        options: ['Cotton cloth', 'Plastic sheet', 'Paper towel', 'Sisal rope'],
        correctIndex: 1,
        explanation: 'Plastic sheet does not soak up water, so it protects clothes from spills.',
      },
    ],
  ),

  buildQuiz(
    {
      id: 'g10-biology-digestion',
      title: 'Human Nutrition and Digestion',
      description: 'Digestive enzymes, absorption and balanced diets.',
      areaId: 'g10-biology',
      gradeId: 'g10',
      levelId: 'senior',
      accent: 'forest',
      icon: 'Dna',
      difficulty: 'Challenging',
      estimatedMin: 12,
    },
    [
      {
        type: 'mcq',
        prompt: 'Where does the digestion of starch begin?',
        options: ['Mouth', 'Stomach', 'Small intestine', 'Oesophagus'],
        correctIndex: 0,
        explanation: 'Salivary amylase in the mouth starts breaking down starch into maltose.',
      },
      {
        type: 'fill_blank',
        prompt: 'The enzyme that begins protein digestion in the stomach is ___.',
        accepted: ['pepsin', 'pepsinogen'],
        explanation: 'Pepsin, activated from pepsinogen by hydrochloric acid, digests proteins into peptides in the stomach.',
      },
      {
        type: 'true_false',
        prompt: 'Villi in the small intestine increase the surface area for absorption.',
        answer: true,
        explanation: 'Villi and microvilli greatly increase the surface area of the ileum, making absorption of digested food more efficient.',
      },
      {
        type: 'matching',
        prompt: 'Match each digestive enzyme to the nutrient it digests.',
        pairs: [
          { left: 'Amylase', right: 'Starch' },
          { left: 'Pepsin', right: 'Proteins' },
          { left: 'Lipase', right: 'Fats' },
        ],
        explanation: 'Amylase acts on starch, pepsin on proteins and lipase on fats (lipids).',
      },
      {
        type: 'mcq',
        prompt: 'In the diagram of the human digestive system, which letter marks the stomach?',
        imageUrl: '/images/questions/digestive-system.svg',
        imageAlt: 'Simplified diagram of the digestive system with parts labelled A, B, C and D',
        options: ['A', 'B', 'C', 'D'],
        correctIndex: 1,
        explanation: 'B marks the stomach, the muscular bag where food is churned and protein digestion begins.',
      },
      {
        type: 'short_answer',
        prompt: 'State two adaptations of the ileum for absorption of digested food. Include one surface-area adaptation and one transport adaptation.',
        modelAnswer: 'Surface area: villi and microvilli (and long, folded ileum). Transport: a rich blood supply / lacteals close to the surface.',
        keywords: ['villi', 'blood'],
        explanation: 'Villi and microvilli increase surface area, while a rich blood supply (and lacteals) quickly carries absorbed nutrients away.',
      },
      {
        type: 'drag_drop',
        prompt: 'Sort each nutrient by its main function in the body.',
        bins: [
          { id: 'energy', label: 'Energy-giving' },
          { id: 'body', label: 'Body-building' },
          { id: 'protective', label: 'Protective' },
        ],
        items: [
          { id: 'n1', label: 'Carbohydrates', binId: 'energy' },
          { id: 'n2', label: 'Proteins', binId: 'body' },
          { id: 'n3', label: 'Vitamin C', binId: 'protective' },
          { id: 'n4', label: 'Fats and oils', binId: 'energy' },
          { id: 'n5', label: 'Minerals', binId: 'protective' },
        ],
        explanation: 'Carbohydrates and fats supply energy, proteins build and repair the body, while vitamins and minerals protect health.',
      },
    ],
  ),

  buildQuiz(
    {
      id: 'g10-physics-motion',
      title: 'Forces and Motion',
      description: 'Newton\'s laws, equations of motion, energy and units.',
      areaId: 'g10-physics',
      gradeId: 'g10',
      levelId: 'senior',
      accent: 'sky',
      icon: 'Atom',
      difficulty: 'Challenging',
      estimatedMin: 10,
    },
    [
      {
        type: 'mcq',
        prompt: 'The SI unit of force is the:',
        options: ['Joule', 'Newton', 'Watt', 'Pascal'],
        correctIndex: 1,
        explanation: 'Force is measured in newtons (N). One newton is the force that gives a 1 kg mass an acceleration of 1 m/s².',
      },
      {
        type: 'fill_blank',
        prompt: 'A car starts from rest and accelerates at 2 m/s² for 5 s. Its final velocity is ___ m/s.',
        accepted: ['10'],
        explanation: 'Using v = u + at: v = 0 + 2 × 5 = 10 m/s.',
      },
      {
        type: 'true_false',
        prompt: 'Newton\'s second law of motion is summarised by the equation F = ma.',
        answer: true,
        explanation: 'The resultant force equals mass times acceleration: F = ma.',
      },
      {
        type: 'matching',
        prompt: 'Match each quantity to its SI unit.',
        pairs: [
          { left: 'Work', right: 'Joule' },
          { left: 'Power', right: 'Watt' },
          { left: 'Force', right: 'Newton' },
          { left: 'Momentum', right: 'Kilogram metre per second' },
        ],
        explanation: 'Work is measured in joules, power in watts, force in newtons and momentum in kg m/s.',
      },
      {
        type: 'short_answer',
        prompt: 'State the formula for kinetic energy and explain what it tells us about energy and speed.',
        modelAnswer: 'KE = ½mv². Kinetic energy is the energy of a moving object and it increases with the square of the speed.',
        keywords: ['mv', 'energy', 'speed'],
        explanation: 'KE = ½mv² depends on mass m and the square of speed v, so doubling speed quadruples kinetic energy.',
      },
      {
        type: 'mcq',
        prompt: 'A resultant force of 12 N acts on a 3 kg mass. What is its acceleration?',
        options: ['4 m/s²', '36 m/s²', '0.25 m/s²', '9 m/s²'],
        correctIndex: 0,
        explanation: 'From F = ma, a = F ÷ m = 12 ÷ 3 = 4 m/s².',
      },
    ],
  ),

  buildQuiz(
    {
      id: 'g10-compsci-systems',
      title: 'Computer Systems and Algorithms',
      description: 'Hardware, software, binary numbers and flowchart symbols.',
      areaId: 'g10-compsci',
      gradeId: 'g10',
      levelId: 'senior',
      accent: 'violet',
      icon: 'Laptop',
      difficulty: 'Growing',
      estimatedMin: 8,
    },
    [
      {
        type: 'mcq',
        prompt: 'Which of these is an input device?',
        options: ['Monitor', 'Keyboard', 'Printer', 'Speaker'],
        correctIndex: 1,
        explanation: 'A keyboard sends data into the computer, so it is an input device. Monitors, printers and speakers are output devices.',
      },
      {
        type: 'true_false',
        prompt: 'Binary uses only the digits 0 and 1.',
        answer: true,
        explanation: 'Binary is a base-2 number system that uses only two digits: 0 and 1.',
      },
      {
        type: 'fill_blank',
        prompt: 'The binary number 1010 is equal to ___ in decimal.',
        accepted: ['10'],
        explanation: '1010₂ = (1 × 8) + (0 × 4) + (1 × 2) + (0 × 1) = 8 + 2 = 10.',
      },
      {
        type: 'matching',
        prompt: 'Match each flowchart symbol to its meaning.',
        pairs: [
          { left: 'Oval', right: 'Start or end' },
          { left: 'Rectangle', right: 'Process or instruction' },
          { left: 'Diamond', right: 'Decision' },
          { left: 'Parallelogram', right: 'Input or output' },
        ],
        explanation: 'Flowcharts use standard symbols: oval for start/end, rectangle for processes, diamond for decisions and parallelogram for input/output.',
      },
      {
        type: 'drag_drop',
        prompt: 'Sort each item as hardware or software.',
        bins: [
          { id: 'hardware', label: 'Hardware' },
          { id: 'software', label: 'Software' },
        ],
        items: [
          { id: 'h1', label: 'CPU', binId: 'hardware' },
          { id: 'h2', label: 'Monitor', binId: 'hardware' },
          { id: 'h3', label: 'Operating system', binId: 'software' },
          { id: 'h4', label: 'Web browser', binId: 'software' },
        ],
        explanation: 'Hardware refers to physical parts of the computer. Software refers to programs and instructions.',
      },
      {
        type: 'short_answer',
        prompt: 'A program adds two numbers entered by the user. Describe the two main steps it must perform. Use the words input and output.',
        modelAnswer: 'The program takes input (reads the two numbers), adds them, then produces output (displays the sum).',
        keywords: ['input', 'output'],
        explanation: 'Every program follows input → process → output. Here the process step is addition.',
      },
      {
        type: 'mcq',
        prompt: 'What is the decimal number 13 in binary?',
        options: ['1101', '1011', '1110', '1001'],
        correctIndex: 0,
        explanation: '13 = 8 + 4 + 1 = 1101₂.',
      },
    ],
  ),
]

export const QUIZ_MAP: Record<string, Quiz> = Object.fromEntries(QUIZZES.map((quiz) => [quiz.id, quiz]))

export function getQuizById(id: string): Quiz | undefined {
  return QUIZ_MAP[id]
}

export function quizzesForGrade(gradeId: string): Quiz[] {
  return QUIZZES.filter((quiz) => quiz.gradeId === gradeId)
}

export function quizzesForArea(areaId: string): Quiz[] {
  return QUIZZES.filter((quiz) => quiz.areaId === areaId)
}

export const QUESTION_TYPE_LABELS: Record<Question['type'], string> = {
  mcq: 'Multiple choice',
  true_false: 'True or false',
  fill_blank: 'Fill in the blank',
  short_answer: 'Short answer',
  matching: 'Matching',
  drag_drop: 'Drag and drop',
}

export function questionTypeLabel(question: Question): string {
  if (question.type === 'mcq' && question.imageUrl) return 'Picture question'
  return QUESTION_TYPE_LABELS[question.type]
}
