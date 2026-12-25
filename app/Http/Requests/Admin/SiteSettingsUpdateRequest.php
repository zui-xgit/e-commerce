<?php

namespace App\Http\Requests\Admin;

use App\Support\SiteSettings;
use Illuminate\Foundation\Http\FormRequest;

class SiteSettingsUpdateRequest extends FormRequest
{
    public function authorize(): bool
    {
        return true;
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return SiteSettings::rules();
    }

    /**
     * Drop file fields that were submitted empty (e.g. an empty string from
     * FormData when no file was chosen) so the image/mimes rules don't fire.
     * Only the input bag is touched; real uploads stay in the files bag.
     */
    protected function prepareForValidation(): void
    {
        foreach (SiteSettings::definitions() as $key => $definition) {
            if (($definition['type'] ?? null) !== 'file') {
                continue;
            }

            $value = $this->input($key);

            // No real upload, and the field arrived empty/null → remove it.
            if (! $this->hasFile($key) && ($value === '' || $value === null)) {
                $this->request->remove($key);
            }
        }
    }
}