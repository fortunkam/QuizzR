// Installed before navigation. Never let a question-set request reach the server.
async function mockQuizApi(context, { failList = false } = {}) {
  const quizzes = new Map();
  const calls = [];

  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    // Nothing outside the test server, including telemetry and images, may leave
    // the browser. This also prevents quiz requests to another origin.
    if (url.origin !== 'http://127.0.0.1:5187') return route.abort();

    if (!url.pathname.toLowerCase().startsWith('/questionset')) {
      return route.continue();
    }

    const path = url.pathname.toLowerCase();
    const method = request.method();
    const body = method === 'POST' ? request.postDataJSON() : undefined;
    calls.push({ path, method, query: Object.fromEntries(url.searchParams), body });
    const json = (value, status = 200) => route.fulfill({ status, json: value });
    const summary = quiz => ({
      id: quiz.id, userid: quiz.userid, title: quiz.title,
      folderPath: quiz.folderPath, questionCount: quiz.questions.length,
      lastModified: '2025-01-01T00:00:00Z',
    });

    if (path === '/questionset/list' && method === 'GET') {
      return failList ? json({ error: 'unavailable' }, 503)
        : json([...quizzes.values()].filter(q => q.userid === url.searchParams.get('userId')).map(summary));
    }
    if (path === '/questionset/upsert' && method === 'POST') {
      quizzes.set(`${body.userid}/${body.folderPath ? `${body.folderPath}/` : ''}${body.id}`, structuredClone(body));
      return json(summary(body));
    }
    if (path === '/questionset/get' && method === 'GET') {
      const quiz = quizzes.get(`${url.searchParams.get('userId')}/${url.searchParams.get('id')}`);
      return quiz ? json(quiz) : json({ error: 'not found' }, 404);
    }
    if (path === '/questionset/delete' && method === 'DELETE') {
      quizzes.delete(`${url.searchParams.get('userId')}/${url.searchParams.get('id')}`);
      return route.fulfill({ status: 204 });
    }
    return json({ error: `Unexpected quiz request: ${method} ${path}` }, 500);
  });
  return { calls, quizzes };
}

module.exports = { mockQuizApi };
