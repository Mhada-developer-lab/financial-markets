<?php

namespace App\Http\Controllers\Admin;

use App\Http\Controllers\Controller;
use App\Http\Requests\Admin\StoreTradeScreenshotRequest;
use App\Http\Requests\Admin\UpdateTradeScreenshotRequest;
use App\Models\TradeScreenshot;
use Illuminate\Contracts\View\View;
use Illuminate\Http\RedirectResponse;
use Illuminate\Support\Facades\Storage;
use RuntimeException;

class TradeScreenshotController extends Controller
{
    public function index(): View
    {
        return view('admin.trade-screenshots.index', [
            'tradeScreenshots' => TradeScreenshot::query()
                ->latest('trade_date')
                ->latest('id')
                ->paginate(12),
        ]);
    }

    public function create(): View
    {
        return view('admin.trade-screenshots.form', [
            'tradeScreenshot' => new TradeScreenshot,
        ]);
    }

    public function store(StoreTradeScreenshotRequest $request): RedirectResponse
    {
        $data = $request->validated();
        $imagePath = $request->file('image')->storePublicly('trade-screenshots', 'public');

        if ($imagePath === false) {
            throw new RuntimeException('The trade screenshot could not be stored.');
        }

        unset($data['image'], $data['verification_confirmed'], $data['is_published']);

        TradeScreenshot::create([
            ...$data,
            'image_path' => $imagePath,
            'is_verified' => true,
            'is_published' => $request->boolean('is_published'),
            'verified_at' => now(),
            'verified_by' => $request->user()->id,
            'created_by' => $request->user()->id,
        ]);

        return redirect()
            ->route('admin.trade-screenshots.index')
            ->with('status', __('Trade screenshot saved.'));
    }

    public function edit(TradeScreenshot $tradeScreenshot): View
    {
        return view('admin.trade-screenshots.form', compact('tradeScreenshot'));
    }

    public function update(UpdateTradeScreenshotRequest $request, TradeScreenshot $tradeScreenshot): RedirectResponse
    {
        $data = $request->validated();
        $previousImagePath = $tradeScreenshot->image_path;

        if ($request->hasFile('image')) {
            $imagePath = $request->file('image')->storePublicly('trade-screenshots', 'public');

            if ($imagePath === false) {
                throw new RuntimeException('The replacement trade screenshot could not be stored.');
            }

            $data['image_path'] = $imagePath;
        }

        unset($data['image'], $data['verification_confirmed']);

        $data['is_verified'] = true;
        $data['is_published'] = $request->boolean('is_published');
        $data['verified_at'] = now();
        $data['verified_by'] = $request->user()->id;
        $tradeScreenshot->update($data);

        if (isset($data['image_path']) && $previousImagePath !== $data['image_path']) {
            $this->deleteStoredImage($previousImagePath);
        }

        return redirect()
            ->route('admin.trade-screenshots.index')
            ->with('status', __('Trade screenshot updated.'));
    }

    public function destroy(TradeScreenshot $tradeScreenshot): RedirectResponse
    {
        $imagePath = $tradeScreenshot->image_path;
        $tradeScreenshot->delete();
        $this->deleteStoredImage($imagePath);

        return redirect()
            ->route('admin.trade-screenshots.index')
            ->with('status', __('Trade screenshot deleted.'));
    }

    private function deleteStoredImage(string $imagePath): void
    {
        $disk = Storage::disk('public');

        if ($disk->exists($imagePath) && ! $disk->delete($imagePath)) {
            throw new RuntimeException('The stored trade screenshot could not be deleted.');
        }
    }
}
