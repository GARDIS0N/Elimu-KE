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

  /* ---------------- Pre-Primary: PP1 & PP2 ---------------- */

  buildQuiz(
    {
      id: 'pp1-math-counting',
      title: 'PP1 Counting and Shapes Play',
      description: 'Count objects up to 10, compare groups and spot everyday shapes.',
      areaId: 'pp1-math',
      gradeId: 'pp1',
      levelId: 'pre-primary',
      accent: 'golden',
      icon: 'Calculator',
      difficulty: 'Starter',
      estimatedMin: 4,
    },
    [
      {
        type: 'mcq',
        prompt: 'Look at the picture. How many apples are there?',
        imageUrl: '/images/questions/apples.svg',
        imageAlt: 'Five red apples arranged in two rows',
        options: ['3', '4', '5', '6'],
        correctIndex: 2,
        explanation: 'Count them one by one: 1, 2, 3, 4, 5 apples.',
      },
      {
        type: 'true_false',
        prompt: 'A ball is round like a circle.',
        answer: true,
        explanation: 'A circle is round with no corners, just like a ball or a plate.',
      },
      {
        type: 'fill_blank',
        prompt: 'What number comes after 4? 1, 2, 3, 4, ___',
        accepted: ['5', 'five'],
        explanation: 'When counting in order, 5 comes right after 4.',
      },
      {
        type: 'matching',
        prompt: 'Match each object to its shape.',
        pairs: [
          { left: 'Plate', right: 'Circle' },
          { left: 'Window', right: 'Rectangle' },
          { left: 'Samosa', right: 'Triangle' },
        ],
        explanation: 'A plate is round (circle), a window has four sides (rectangle), and a samosa has three sides (triangle).',
      },
    ],
  ),

  buildQuiz(
    {
      id: 'pp2-language-sounds',
      title: 'PP2 Polite Words and Letter Sounds',
      description: 'Practise polite greetings, daily routines and beginning letter sounds.',
      areaId: 'pp2-language',
      gradeId: 'pp2',
      levelId: 'pre-primary',
      accent: 'sky',
      icon: 'BookOpen',
      difficulty: 'Starter',
      estimatedMin: 4,
    },
    [
      {
        type: 'mcq',
        prompt: 'What polite word do we say when someone gives us a gift?',
        options: ['Thank you', 'Go away', 'Later', 'Nothing'],
        correctIndex: 0,
        explanation: 'We say "Thank you" to show gratitude when someone helps us or gives us something.',
      },
      {
        type: 'true_false',
        prompt: 'The word "cat" starts with the same sound as "cup".',
        answer: true,
        explanation: 'Both "cat" and "cup" begin with the /k/ sound.',
      },
      {
        type: 'fill_blank',
        prompt: 'When we wake up in the morning, we say "Good ___".',
        accepted: ['morning'],
        explanation: 'We greet people with "Good morning" at the start of the day.',
      },
      {
        type: 'drag_drop',
        prompt: 'Sort each word into polite words or animals.',
        bins: [
          { id: 'polite', label: 'Polite words' },
          { id: 'animals', label: 'Animals' },
        ],
        items: [
          { id: 'p1', label: 'Please', binId: 'polite' },
          { id: 'p2', label: 'Sorry', binId: 'polite' },
          { id: 'a1', label: 'Goat', binId: 'animals' },
          { id: 'a2', label: 'Hen', binId: 'animals' },
        ],
        explanation: '"Please" and "Sorry" are polite words; goat and hen are animals.',
      },
    ],
  ),

  /* ---------------- Lower Primary: Grade 2 & Grade 3 ---------------- */

  buildQuiz(
    {
      id: 'g2-math-place-value',
      title: 'Grade 2 Place Value and Addition',
      description: 'Tens and ones, adding two-digit numbers and Kenyan shilling coins.',
      areaId: 'g2-math',
      gradeId: 'g2',
      levelId: 'primary',
      accent: 'forest',
      icon: 'Calculator',
      difficulty: 'Starter',
      estimatedMin: 5,
    },
    [
      {
        type: 'mcq',
        prompt: 'In the number 47, what is the value of the digit 4?',
        options: ['4 ones', '40 (4 tens)', '400', '7 tens'],
        correctIndex: 1,
        explanation: 'In 47, the 4 is in the tens place, so it stands for 4 tens = 40.',
      },
      {
        type: 'fill_blank',
        prompt: '23 + 15 = ___',
        accepted: ['38'],
        explanation: 'Add the tens (20 + 10 = 30) and the ones (3 + 5 = 8): 30 + 8 = 38.',
      },
      {
        type: 'true_false',
        prompt: 'Two 10-shilling coins have the same value as one 20-shilling coin.',
        answer: true,
        explanation: '10 + 10 = 20 shillings.',
      },
      {
        type: 'matching',
        prompt: 'Match each number to its expanded form.',
        pairs: [
          { left: '34', right: '30 + 4' },
          { left: '52', right: '50 + 2' },
          { left: '89', right: '80 + 9' },
        ],
        explanation: 'Each two-digit number splits into its tens and ones.',
      },
    ],
  ),

  buildQuiz(
    {
      id: 'g3-environmental-care',
      title: 'Grade 3 Weather, Soil and Water Care',
      description: 'Keeping water clean, caring for soil and staying safe in different weather.',
      areaId: 'g3-environmental',
      gradeId: 'g3',
      levelId: 'primary',
      accent: 'teal',
      icon: 'Leaf',
      difficulty: 'Starter',
      estimatedMin: 5,
    },
    [
      {
        type: 'mcq',
        prompt: 'Which method makes drinking water safe by killing germs?',
        options: ['Boiling the water', 'Leaving it uncovered', 'Adding soil', 'Storing it in a dirty cup'],
        correctIndex: 0,
        explanation: 'Boiling water kills harmful germs and makes it safe to drink.',
      },
      {
        type: 'true_false',
        prompt: 'Planting trees helps protect soil from being washed away by heavy rain.',
        answer: true,
        explanation: 'Tree roots hold the soil firmly together and reduce soil erosion.',
      },
      {
        type: 'fill_blank',
        prompt: 'The main source of natural light and warmth during the day is the ___.',
        accepted: ['sun'],
        explanation: 'The sun provides natural light and warmth for plants, animals and people.',
      },
      {
        type: 'short_answer',
        prompt: 'Give one way you can save water at home or school. Use the word tap or water.',
        modelAnswer: 'Turn off the tap tightly after washing hands so water is not wasted.',
        keywords: ['water'],
        explanation: 'Turning off taps, fixing leaks and reusing rinsing water for plants all conserve water.',
      },
    ],
  ),

  /* ---------------- Upper Primary: Grade 6 ---------------- */

  buildQuiz(
    {
      id: 'g6-math-percentages',
      title: 'Grade 6 Decimals, Percentages and Area',
      description: 'Convert between fractions, decimals and percentages and solve real-life problems.',
      areaId: 'g6-math',
      gradeId: 'g6',
      levelId: 'primary',
      accent: 'forest',
      icon: 'Calculator',
      difficulty: 'Growing',
      estimatedMin: 7,
    },
    [
      {
        type: 'mcq',
        prompt: 'What is 3/4 written as a percentage?',
        options: ['25%', '50%', '75%', '80%'],
        correctIndex: 2,
        explanation: '3 ÷ 4 = 0.75, and 0.75 × 100 = 75%.',
      },
      {
        type: 'fill_blank',
        prompt: 'A rectangular shamba is 12 m long and 5 m wide. Its area is ___ m².',
        accepted: ['60'],
        explanation: 'Area of a rectangle = length × width = 12 × 5 = 60 m².',
      },
      {
        type: 'true_false',
        prompt: '0.2 is equal to 20%.',
        answer: true,
        explanation: '0.2 = 2/10 = 20/100 = 20%.',
      },
      {
        type: 'matching',
        prompt: 'Match each fraction to its equivalent percentage.',
        pairs: [
          { left: '1/2', right: '50%' },
          { left: '1/4', right: '25%' },
          { left: '1/5', right: '20%' },
          { left: '1/10', right: '10%' },
        ],
        explanation: 'Multiply each fraction by 100% to convert it to a percentage.',
      },
      {
        type: 'short_answer',
        prompt: 'A pair of shoes costs KSh 1,000 and has a 10% discount. Explain how to find the new price using the word discount or 100.',
        modelAnswer: '10% of 1,000 is 100, so subtract KSh 100 from 1,000 to get KSh 900.',
        keywords: ['100'],
        explanation: '10% of KSh 1,000 = KSh 100 discount, leaving KSh 900.',
      },
    ],
  ),

  /* ---------------- Junior School: Grade 8 & Grade 9 ---------------- */

  buildQuiz(
    {
      id: 'g8-intscience-mixtures',
      title: 'Grade 8 Mixtures, Acids and Bases',
      description: 'Separate mixtures, identify acids and bases with indicators and understand pH.',
      areaId: 'g8-intscience',
      gradeId: 'g8',
      levelId: 'junior',
      accent: 'teal',
      icon: 'FlaskConical',
      difficulty: 'Growing',
      estimatedMin: 7,
    },
    [
      {
        type: 'mcq',
        prompt: 'Which separation method is best for separating sand mixed with water?',
        options: ['Filtration', 'Magnetism', 'Sublimation', 'Chromatography'],
        correctIndex: 0,
        explanation: 'Sand is insoluble in water, so passing the mixture through filter paper traps the sand as residue.',
      },
      {
        type: 'true_false',
        prompt: 'Lemon juice turns blue litmus paper red because it is acidic.',
        answer: true,
        explanation: 'Acids such as citric acid in lemon juice turn blue litmus paper red.',
      },
      {
        type: 'fill_blank',
        prompt: 'Pure water has a neutral pH of ___.',
        accepted: ['7', 'seven'],
        explanation: 'On the pH scale (0–14), 7 is neutral, below 7 is acidic, and above 7 is basic/alkaline.',
      },
      {
        type: 'drag_drop',
        prompt: 'Sort each everyday substance as an acid or a base.',
        bins: [
          { id: 'acid', label: 'Acid' },
          { id: 'base', label: 'Base / Alkaline' },
        ],
        items: [
          { id: 'ac1', label: 'Vinegar', binId: 'acid' },
          { id: 'ac2', label: 'Orange juice', binId: 'acid' },
          { id: 'ba1', label: 'Baking soda solution', binId: 'base' },
          { id: 'ba2', label: 'Soapy water', binId: 'base' },
        ],
        explanation: 'Vinegar and citrus juices are acidic; baking soda and soap solutions are basic.',
      },
      {
        type: 'short_answer',
        prompt: 'Why is a magnet useful for separating iron filings from sulphur powder? Use the word magnetic.',
        modelAnswer: 'Iron is magnetic and is attracted to the magnet, while sulphur is non-magnetic and stays behind.',
        keywords: ['magnetic'],
        explanation: 'Iron is a magnetic material whereas sulphur is non-magnetic.',
      },
    ],
  ),

  buildQuiz(
    {
      id: 'g9-math-linear-geometry',
      title: 'Grade 9 Linear Equations and Pythagoras',
      description: 'Gradients, linear equations, right-angled triangles and statistical averages.',
      areaId: 'g9-math',
      gradeId: 'g9',
      levelId: 'junior',
      accent: 'forest',
      icon: 'Calculator',
      difficulty: 'Challenging',
      estimatedMin: 8,
    },
    [
      {
        type: 'mcq',
        prompt: 'A right-angled triangle has shorter sides 3 cm and 4 cm. What is the length of its hypotenuse?',
        options: ['5 cm', '6 cm', '7 cm', '12 cm'],
        correctIndex: 0,
        explanation: 'By Pythagoras’ theorem: c² = 3² + 4² = 9 + 16 = 25, so c = 5 cm.',
      },
      {
        type: 'fill_blank',
        prompt: 'In the linear equation y = 3x + 2, the gradient (slope) is ___.',
        accepted: ['3'],
        explanation: 'In y = mx + c, m is the gradient (3) and c is the y-intercept (2).',
      },
      {
        type: 'true_false',
        prompt: 'The mean of the numbers 4, 6 and 8 is 6.',
        answer: true,
        explanation: '(4 + 6 + 8) ÷ 3 = 18 ÷ 3 = 6.',
      },
      {
        type: 'matching',
        prompt: 'Match each statistical measure to its definition.',
        pairs: [
          { left: 'Mean', right: 'Sum of values divided by count' },
          { left: 'Median', right: 'Middle value when ordered' },
          { left: 'Mode', right: 'Most frequent value' },
          { left: 'Range', right: 'Highest minus lowest value' },
        ],
        explanation: 'Mean, median and mode are measures of central tendency; range measures spread.',
      },
      {
        type: 'short_answer',
        prompt: 'Solve 4x - 5 = 11 and explain your first step using the word add or 5.',
        modelAnswer: 'First add 5 to both sides to get 4x = 16, then divide by 4 to get x = 4.',
        keywords: ['4'],
        explanation: '4x = 16 → x = 4.',
      },
    ],
  ),

  /* ---------------- Senior School: Grade 11 & Grade 12 ---------------- */

  buildQuiz(
    {
      id: 'g11-chemistry-moles',
      title: 'Grade 11 Chemical Bonding and Stoichiometry',
      description: 'Ionic vs covalent bonding, balanced equations and mole calculations.',
      areaId: 'g11-chemistry',
      gradeId: 'g11',
      levelId: 'senior',
      accent: 'violet',
      icon: 'FlaskConical',
      difficulty: 'Challenging',
      estimatedMin: 8,
    },
    [
      {
        type: 'mcq',
        prompt: 'Which type of bond is formed when electrons are transferred from a metal to a non-metal?',
        options: ['Ionic bond', 'Covalent bond', 'Metallic bond', 'Hydrogen bond'],
        correctIndex: 0,
        explanation: 'Ionic bonds form through electrostatic attraction between oppositely charged ions created by electron transfer.',
      },
      {
        type: 'true_false',
        prompt: 'In a balanced chemical equation, the total number of atoms of each element is the same on both sides.',
        answer: true,
        explanation: 'This follows the law of conservation of mass.',
      },
      {
        type: 'fill_blank',
        prompt: 'The relative molecular mass (Mr) of water (H₂O, where H = 1 and O = 16) is ___.',
        accepted: ['18'],
        explanation: 'Mr(H₂O) = (2 × 1) + 16 = 18.',
      },
      {
        type: 'drag_drop',
        prompt: 'Classify each substance by its primary bonding type.',
        bins: [
          { id: 'ionic', label: 'Ionic' },
          { id: 'covalent', label: 'Covalent' },
        ],
        items: [
          { id: 'b1', label: 'Sodium chloride (NaCl)', binId: 'ionic' },
          { id: 'b2', label: 'Magnesium oxide (MgO)', binId: 'ionic' },
          { id: 'b3', label: 'Water (H₂O)', binId: 'covalent' },
          { id: 'b4', label: 'Carbon dioxide (CO₂)', binId: 'covalent' },
        ],
        explanation: 'Metal + non-metal compounds like NaCl and MgO are ionic; non-metal molecules like H₂O and CO₂ are covalent.',
      },
      {
        type: 'short_answer',
        prompt: 'Why do ionic compounds conduct electricity when molten or dissolved in water? Use the word ions.',
        modelAnswer: 'When molten or in aqueous solution, the ions are free to move and carry electrical charge.',
        keywords: ['ions'],
        explanation: 'Mobile charged ions carry electric current in molten or aqueous ionic compounds.',
      },
    ],
  ),

  buildQuiz(
    {
      id: 'g12-economics-macro',
      title: 'Grade 12 Macroeconomics and Kenyan Development',
      description: 'GDP, inflation, fiscal vs monetary policy and East African trade.',
      areaId: 'g12-economics',
      gradeId: 'g12',
      levelId: 'senior',
      accent: 'forest',
      icon: 'Globe2',
      difficulty: 'Challenging',
      estimatedMin: 8,
    },
    [
      {
        type: 'mcq',
        prompt: 'Which institution is responsible for monetary policy and issuing currency in Kenya?',
        options: ['Central Bank of Kenya (CBK)', 'Kenya Revenue Authority (KRA)', 'Nairobi Securities Exchange', 'Kenya Bureau of Standards'],
        correctIndex: 0,
        explanation: 'The Central Bank of Kenya formulates monetary policy, regulates commercial banks and issues Kenyan currency.',
      },
      {
        type: 'true_false',
        prompt: 'Inflation is a sustained general rise in the price level of goods and services over time.',
        answer: true,
        explanation: 'Inflation reduces the purchasing power of money as average prices increase.',
      },
      {
        type: 'fill_blank',
        prompt: 'The total monetary value of all final goods and services produced within a country in a year is called ___.',
        accepted: ['GDP', 'gross domestic product'],
        explanation: 'Gross Domestic Product (GDP) measures domestic economic output.',
      },
      {
        type: 'matching',
        prompt: 'Match each economic tool to its policy category.',
        pairs: [
          { left: 'Central Bank interest rate', right: 'Monetary policy' },
          { left: 'Government taxation and budget', right: 'Fiscal policy' },
          { left: 'EAC customs union', right: 'Regional trade integration' },
        ],
        explanation: 'Monetary policy is run by the central bank; fiscal policy uses government spending and taxation.',
      },
      {
        type: 'short_answer',
        prompt: 'State one way value addition in agriculture (such as processing coffee or tea locally) benefits Kenya’s economy. Use the word jobs or export.',
        modelAnswer: 'Local processing creates jobs and increases export earnings compared to selling raw produce.',
        keywords: ['jobs'],
        explanation: 'Value addition builds agro-processing jobs, raises farmer incomes and increases foreign exchange earnings.',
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
