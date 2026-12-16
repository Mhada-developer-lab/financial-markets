<div class="language-switcher" role="group" aria-label="{{ __('Choose language') }}">
    @foreach (['en' => 'EN', 'sw' => 'SW'] as $locale => $label)
        <form method="POST" action="{{ route('language.update') }}">
            @csrf
            <input type="hidden" name="locale" value="{{ $locale }}">
            <input type="hidden" name="return_to" value="{{ request()->getRequestUri() }}">
            <button
                type="submit"
                class="{{ app()->getLocale() === $locale ? 'active' : '' }}"
                aria-label="{{ $locale === 'en' ? __('English') : __('Kiswahili') }}"
                aria-pressed="{{ app()->getLocale() === $locale ? 'true' : 'false' }}"
            >{{ $label }}</button>
        </form>
    @endforeach
</div>
