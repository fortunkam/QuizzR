const { test, expect } = require('@playwright/test');
const { mockQuizApi } = require('./quiz-api');

async function createQuiz(page) {
  await page.goto('/manage');
  await expect(page.getByRole('heading', { name: 'Quiz Manager' })).toBeVisible();
  await page.getByRole('button', { name: 'Create new quiz' }).click();
  await expect(page.getByRole('heading', { name: 'Quiz editor' })).toBeVisible();
}

async function addQuestion(page, type) {
  await page.getByRole('button', { name: '+ New question' }).click();
  await page.getByRole('dialog').getByRole('button', { name: type }).click();
}

test('creates, saves, lists and reopens a quiz with two question types', async ({ page, context }) => {
  const api = await mockQuizApi(context);
  await createQuiz(page);
  await expect(page.getByText('0 questions')).toBeVisible();
  await page.getByLabel('Quiz name').fill('Browser quiz');
  await addQuestion(page, 'Multiple Choice');
  await page.getByLabel('Question', { exact: true }).fill('What is 2 + 2?');
  await page.getByLabel('Image URL').fill('https://example.test/quiz.png');
  await page.getByLabel('Timeout (seconds)').fill('30');
  for (const [label, answer] of Object.entries({ Y: '3', X: '4', B: '5', A: '6' })) {
    await page.getByLabel(`Option ${label}`).fill(answer);
  }
  await page.locator('.answer-row').filter({ has: page.getByLabel('Option X') }).getByLabel('Correct').check();

  await addQuestion(page, 'True / False');
  await page.getByLabel('Question', { exact: true }).fill('The sky is blue');
  await page.getByLabel('Image URL').fill('https://example.test/sky.png');
  await page.getByLabel('True', { exact: true }).check();
  await expect(page.getByText('2 questions', { exact: true })).toBeVisible();
  await page.getByRole('button', { name: 'Save & close' }).click();
  await expect(page.getByRole('heading', { name: 'Quiz Manager' })).toBeVisible();
  await expect(page.getByRole('heading', { name: 'Browser quiz' })).toBeVisible();

  const saves = api.calls.filter(call => call.path === '/questionset/upsert');
  expect(saves).toHaveLength(2); // initial blank quiz and edited quiz
  expect(saves[0].body).toMatchObject({ title: '', userid: 'local-development', questions: [] });
  expect(saves[1].body).toMatchObject({
    id: saves[0].body.id, title: 'Browser quiz', userid: 'local-development',
    questions: [
      { questionType: 'multipleChoice', title: 'What is 2 + 2?', imageUrl: 'https://example.test/quiz.png', timeout: 30, options: ['3', '4', '5', '6'], correctAnswerIndex: 1 },
      { questionType: 'trueFalse', title: 'The sky is blue', imageUrl: 'https://example.test/sky.png', timeout: 20, isTrue: true },
    ],
  });
  await page.getByRole('button', { name: 'Edit Browser quiz' }).click();
  await expect(page.getByLabel('Quiz name')).toHaveValue('Browser quiz');
  await expect(page.getByLabel('Question', { exact: true })).toHaveValue('What is 2 + 2?');
  await expect(page.getByLabel('Option X')).toHaveValue('4');
  await page.getByRole('button', { name: /The sky is blue/ }).click();
  await expect(page.getByLabel('True', { exact: true })).toBeChecked();
});

test('blocks saving an incomplete multiple-choice question until it is valid', async ({ page, context }) => {
  const api = await mockQuizApi(context);
  await createQuiz(page);
  await addQuestion(page, 'Multiple Choice');
  await expect(page.getByText('Needs attention')).toBeVisible();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect(page.getByText('Unable to save, One or more questions have validation errors!')).toBeVisible();
  expect(api.calls.filter(call => call.path === '/questionset/upsert')).toHaveLength(1);

  await page.getByLabel('Question', { exact: true }).fill('Choose one');
  await page.getByLabel('Image URL').fill('https://example.test/quiz.png');
  for (const [label, answer] of Object.entries({ Y: 'A', X: 'B', B: 'C', A: 'D' })) {
    await page.getByLabel(`Option ${label}`).fill(answer);
  }
  // Four nonblank options alone are insufficient without a selected correct answer.
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  expect(api.calls.filter(call => call.path === '/questionset/upsert')).toHaveLength(1);
  await page.locator('.answer-row').first().getByLabel('Correct').check();
  await page.getByRole('button', { name: 'Save', exact: true }).click();
  await expect.poll(() => api.calls.filter(call => call.path === '/questionset/upsert').length).toBe(2);
  await expect(page.getByText('Needs attention')).toHaveCount(0);
});

test('cancelling the question picker leaves the quiz empty', async ({ page, context }) => {
  const api = await mockQuizApi(context);
  await createQuiz(page);
  await page.getByRole('button', { name: '+ New question' }).click();
  await page.getByRole('dialog').getByRole('button', { name: 'Cancel' }).click();
  await expect(page.getByRole('dialog')).toHaveCount(0);
  await expect(page.getByText('0 questions')).toBeVisible();
  await page.getByRole('button', { name: 'Save & close' }).click();
  await expect(page.getByRole('heading', { name: 'Quiz Manager' })).toBeVisible();
  expect(api.calls.filter(call => call.path === '/questionset/upsert')[1].body.questions).toEqual([]);
});

test('saves a new quiz in a folder without accessing real storage', async ({ page, context }) => {
  const api = await mockQuizApi(context);
  await createQuiz(page);
  await page.getByLabel('Quiz name').fill('Folder quiz');
  await page.getByLabel('Folder (optional)').fill('training');
  await page.getByRole('button', { name: 'Save & close' }).click();
  await expect(page.getByRole('heading', { name: 'Folder quiz' })).toBeVisible();
  const saves = api.calls.filter(call => call.path === '/questionset/upsert');
  const deletes = api.calls.filter(call => call.method === 'DELETE');
  expect(saves).toHaveLength(2);
  expect(saves[1].body).toMatchObject({ id: saves[0].body.id, folderPath: 'training' });
  expect(deletes).toHaveLength(1);
  expect(deletes[0].query).toEqual({ userId: 'local-development', id: saves[0].body.id });
  await page.getByRole('button', { name: 'Edit Folder quiz' }).click();
  await expect(page.getByLabel('Folder (optional)')).toHaveValue('training');
  expect(api.calls.filter(call => call.path === '/questionset/get').at(-1).query.id).toBe(`training/${saves[0].body.id}`);
});

test('shows an error when the quiz list cannot be loaded', async ({ page, context }) => {
  const api = await mockQuizApi(context, { failList: true });
  await page.goto('/manage');
  await expect(page.getByRole('status')).toHaveText('Unable to load your quizzes. Please refresh and try again.');
  expect(api.calls.filter(call => call.method === 'POST')).toHaveLength(0);
});
