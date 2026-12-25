<?php

namespace App\Http\Requests\Admin;

use Illuminate\Foundation\Http\FormRequest;

class CategorySaveRequest extends FormRequest
{
    /**
     * The admin route group already enforces authentication and the admin role.
     */
    public function authorize(): bool
    {
        return true;
    }

    protected function prepareForValidation(): void
    {
        $sortOrder = $this->input('sort_order');

        $this->merge([
            'is_active'  => $this->boolean('is_active'),
            'sort_order' => ($sortOrder === '' || $sortOrder === null) ? 0 : $sortOrder,
        ]);
    }

    /**
     * @return array<string, array<int, mixed>>
     */
    public function rules(): array
    {
        return [
            'name'            => ['required', 'string', 'max:255'],
            'thumbnail'       => ['nullable', 'image', 'mimes:jpeg,png,webp', 'max:2048'],
            'clear_thumbnail' => ['nullable', 'boolean'],
            'sort_order'      => ['required', 'integer', 'min:0'],
            'is_active'       => ['nullable', 'boolean'],
        ];
    }
}