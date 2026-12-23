using System.Text.Json;
using QuizExperiment.Models.Client;
using Xunit;

namespace QuizExperiment.Models.Test
{
    public class JsonSerializationTests
    {
        [Fact]
        public void LongMultipleChoiceOptions_RoundTripAndReachClientUnchanged()
        {
            var answers = new[]
            {
                new string('a', 250),
                new string('b', 500),
                string.Concat(Enumerable.Repeat("café 日本語 👩🏽‍💻 ", 25)),
                string.Concat(Enumerable.Repeat("unbroken", 80))
            };
            var original = new QuestionSet
            {
                Title = "Long answers",
                Questions = new List<Question>
                {
                    new MultipleChoiceQuestion
                    {
                        Title = "Choose an answer",
                        ImageUrl = "https://example.com/image.png",
                        Options = answers,
                        CorrectAnswerIndex = 3,
                        Timeout = 30
                    }
                }
            };
            var options = new JsonSerializerOptions();
            options.Converters.Add(new PolymorphicQuestionConverter());
            options.Converters.Add(new PolymorphicQuestionListConverter());

            var json = JsonSerializer.Serialize(original, options);
            var restored = JsonSerializer.Deserialize<QuestionSet>(json, options);
            var question = Assert.IsType<MultipleChoiceQuestion>(Assert.Single(restored!.Questions!));
            Assert.True(question.IsValid);
            Assert.Equal(answers, question.Options);
            Assert.Equal(3, question.CorrectAnswerIndex);

            var clientQuestion = Assert.IsType<ClientMultipleChoiceQuestion>(question.ToClientQuestion());
            var clientJson = JsonSerializer.Serialize<ClientQuestion>(clientQuestion);
            var restoredClient = Assert.IsType<ClientMultipleChoiceQuestion>(
                JsonSerializer.Deserialize<ClientQuestion>(clientJson));
            Assert.Equal(answers, restoredClient.Options);
        }

        [Fact]
        public void DeserializeAndReserialize_V1Schema_PrintsOutput()
        {
            // Arrange
            var baseDir = AppContext.BaseDirectory;
            var jsonPath = Path.Combine(baseDir, "TestData", "v1SchemaQuestionSet.json");
            if (!File.Exists(jsonPath))
            {
                // Try to walk up to the project directory if running from bin/Debug/net10.0
                jsonPath = Path.Combine(baseDir, "..", "..", "..", "TestData", "v1SchemaQuestionSet.json");
                jsonPath = Path.GetFullPath(jsonPath);
            }
            var json = File.ReadAllText(jsonPath);
            var options = new JsonSerializerOptions();
            options.Converters.Add(new PolymorphicQuestionConverter());
            options.Converters.Add(new PolymorphicQuestionListConverter());
            options.PropertyNamingPolicy = null;

            // Act
            var questionSet = JsonSerializer.Deserialize<QuestionSet>(json, options);
            var outputJson = JsonSerializer.Serialize(questionSet, options);

            // Output
            Console.WriteLine("Deserialized and re-serialized JSON:\n" + outputJson);

            // Validate that each question has a questionType property
            using var doc = JsonDocument.Parse(outputJson);
            var questions = doc.RootElement.GetProperty("questions");
            foreach (var question in questions.EnumerateArray())
            {
                Assert.True(question.TryGetProperty("questionType", out _),
                    $"A question is missing the 'questionType' property: {question}");
            }
        }

        [Fact]
        public void SerializingMultipleQuestionTypes()
        {
            // Arrange
            var baseDir = AppContext.BaseDirectory;
            var options = new JsonSerializerOptions();
            options.Converters.Add(new PolymorphicQuestionConverter());
            options.Converters.Add(new PolymorphicQuestionListConverter());
            options.PropertyNamingPolicy = null;

            // Act
            var questionSet = new QuestionSet
            {
                Title = "Sample Quiz",
                Questions = new List<Question>
                {
                    new MultipleChoiceQuestion
                    {
                        Title = "What is the capital of France?",
                        Options = new[] { "Paris", "London", "Berlin" },
                        CorrectAnswerIndex = 0,
                        Timeout = 30
                    },
                    new TrueFalseQuestion
                    {
                        Title = "The sky is blue.",
                        IsTrue = true,
                        Timeout = 15
                    }
                }
            };
            var outputJson = JsonSerializer.Serialize(questionSet, options);
            // Output
            Console.WriteLine("Deserialized and re-serialized JSON:\n" + outputJson);


            // Validate that each question has a questionType property
            using var doc = JsonDocument.Parse(outputJson);
            var questions = doc.RootElement.GetProperty("questions");
            foreach (var question in questions.EnumerateArray())
            {
                Assert.True(question.TryGetProperty("questionType", out _),
                    $"A question is missing the 'questionType' property: {question}");
            }
        }
    }
}