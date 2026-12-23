using System.Security.Claims;
using Microsoft.AspNetCore.Components.Authorization;

namespace QuizExperiment.Admin.Client;

internal sealed class LocalDevelopmentAuthenticationStateProvider : AuthenticationStateProvider
{
    private static readonly AuthenticationState LocalState = new(
        new ClaimsPrincipal(new ClaimsIdentity(
        [
            new Claim("oid", "local-development"),
            new Claim("name", "Local developer"),
            new Claim("given_name", "Local developer")
        ], "LocalDevelopment")));

    public override Task<AuthenticationState> GetAuthenticationStateAsync() => Task.FromResult(LocalState);
}
