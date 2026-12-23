using BlazorApplicationInsights;
using BlazorApplicationInsights.Models;
using Blazored.Toast;
using Blazorise;
using Blazorise.Bootstrap;
using Blazorise.Icons.FontAwesome;
using Microsoft.AspNetCore.Components.Web;
using Microsoft.AspNetCore.Components.WebAssembly.Hosting;
using Microsoft.AspNetCore.Components.Authorization;
using Plk.Blazor.DragDrop;
using QuizExperiment.Admin.Client;

var builder = WebAssemblyHostBuilder.CreateDefault(args);
builder.RootComponents.Add<App>("#app");
builder.RootComponents.Add<HeadOutlet>("head::after");
builder.Services.AddBlazorDragDrop();


builder.Services.AddScoped(sp => new HttpClient { BaseAddress = new Uri(builder.HostEnvironment.BaseAddress) });
builder.Services
      .AddBlazorise(options =>
      {
          options.Immediate = true;
      })
      .AddBootstrapProviders()
      .AddFontAwesomeIcons();

builder.Services.AddSingleton(new HttpClient
{
    BaseAddress = new Uri(builder.HostEnvironment.BaseAddress)
});

builder.Services.AddMsalAuthentication(options =>
{
    builder.Configuration.Bind("AzureAdB2C", options.ProviderOptions.Authentication);
    options.ProviderOptions.DefaultAccessTokenScopes.Add("openid");
    options.ProviderOptions.DefaultAccessTokenScopes.Add("offline_access");
});

// A local browser can exercise guarded pages without signing in. Never select
// this provider for production or when a development server is remotely hosted.
if (builder.HostEnvironment.IsDevelopment() && new Uri(builder.HostEnvironment.BaseAddress).IsLoopback)
{
    builder.Services.AddScoped<AuthenticationStateProvider, LocalDevelopmentAuthenticationStateProvider>();
}

builder.Services.AddBlazorApplicationInsights(config =>
{

    var key = builder.Configuration["AppInsightsConnectionString"];
    if (key == null)
    {
        throw new InvalidOperationException("Application Insights ConnectionString not found in configuration");
    }

    config.ConnectionString = builder.Configuration["AppInsightsConnectionString"];
}, async applicationInsights =>
{ 

    var telemetryItem = new TelemetryItem()
    {
        Tags = new Dictionary<string, object?>()
        {
            { "ai.cloud.role", "SPA" },
            { "ai.cloud.roleInstance", "Blazor Wasm" },
        }
    };

    await applicationInsights.AddTelemetryInitializer(telemetryItem);
    await applicationInsights.TrackPageView();
});

builder.Services.AddBlazoredToast();

builder.Services.AddCascadingAuthenticationState();

await builder.Build().RunAsync();
