<?php

namespace Tests\Feature;

use App\Models\TradeScreenshot;
use App\Models\User;
use Illuminate\Foundation\Testing\LazilyRefreshDatabase;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Tests\TestCase;

class TradeScreenshotManagementTest extends TestCase
{
    use LazilyRefreshDatabase;

    public function test_admin_can_upload_update_and_delete_a_verified_trade_screenshot(): void
    {
        Storage::fake('public');
        $admin = User::factory()->admin()->create();

        $createResponse = $this->actingAs($admin)->post(route('admin.trade-screenshots.store'), [
            'title' => 'Verified EUR/USD trade',
            'instrument' => 'EUR/USD',
            'trade_date' => now()->toDateString(),
            'result_summary' => 'Historical result verified from the original statement.',
            'analysis' => 'Risk and entry plan reviewed.',
            'verification_reference' => 'Original broker statement reference ABC-123.',
            'verification_confirmed' => '1',
            'is_published' => '1',
            'image' => $this->validPng('trade.png'),
        ]);

        $createResponse->assertRedirect(route('admin.trade-screenshots.index'));

        $tradeScreenshot = TradeScreenshot::query()->firstOrFail();
        $originalImagePath = $tradeScreenshot->image_path;

        $this->assertDatabaseHas('trade_screenshots', [
            'id' => $tradeScreenshot->id,
            'is_verified' => true,
            'is_published' => true,
        ]);
        Storage::disk('public')->assertExists($originalImagePath);

        $updateResponse = $this->put(route('admin.trade-screenshots.update', $tradeScreenshot), [
            'title' => 'Updated verified EUR/USD trade',
            'instrument' => 'EUR/USD',
            'trade_date' => now()->toDateString(),
            'result_summary' => 'Updated historical result, verified against source.',
            'analysis' => 'Updated risk and entry plan.',
            'verification_reference' => 'Updated broker statement reference XYZ-789.',
            'verification_confirmed' => '1',
            'is_published' => '1',
            'image' => $this->validPng('updated-trade.png'),
        ]);

        $updateResponse->assertRedirect(route('admin.trade-screenshots.index'));

        $tradeScreenshot->refresh();
        $updatedImagePath = $tradeScreenshot->image_path;

        $this->assertNotSame($originalImagePath, $updatedImagePath);
        Storage::disk('public')->assertMissing($originalImagePath);
        Storage::disk('public')->assertExists($updatedImagePath);

        $deleteResponse = $this->delete(route('admin.trade-screenshots.destroy', $tradeScreenshot));

        $deleteResponse->assertRedirect(route('admin.trade-screenshots.index'));
        $this->assertDatabaseMissing('trade_screenshots', ['id' => $tradeScreenshot->id]);
        Storage::disk('public')->assertMissing($updatedImagePath);
    }

    public function test_trade_cannot_be_published_without_admin_verification_confirmation(): void
    {
        Storage::fake('public');
        $admin = User::factory()->admin()->create();

        $response = $this->actingAs($admin)->post(route('admin.trade-screenshots.store'), [
            'title' => 'Unverified trade',
            'instrument' => 'XAU/USD',
            'trade_date' => now()->toDateString(),
            'result_summary' => 'Unverified result.',
            'analysis' => 'Unverified analysis.',
            'verification_reference' => 'No source has been confirmed.',
            'is_published' => '1',
            'image' => $this->validPng('unverified.png'),
        ]);

        $response->assertSessionHasErrors('verification_confirmed');
        $this->assertSame(0, TradeScreenshot::query()->count());
        Storage::disk('public')->assertEmpty();
    }

    public function test_non_admin_cannot_upload_trade_screenshots(): void
    {
        Storage::fake('public');
        $user = User::factory()->create();

        $response = $this->actingAs($user)->post(route('admin.trade-screenshots.store'), []);

        $response->assertForbidden();
        $this->assertSame(0, TradeScreenshot::query()->count());
        Storage::disk('public')->assertEmpty();
    }

    private function validPng(string $name): UploadedFile
    {
        $content = base64_decode(
            'iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVQIHWP4z8DwHwAFgAI/ScL+nwAAAABJRU5ErkJggg==',
            true,
        );

        $this->assertNotFalse($content);

        return UploadedFile::fake()->createWithContent($name, $content);
    }
}
