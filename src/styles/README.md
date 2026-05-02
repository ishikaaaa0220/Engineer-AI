# Cascade CSS Documentation

## Overview

This comprehensive CSS file follows modern cascade hierarchy principles with proper specificity, CSS custom properties, and utility-first design patterns.

## File Structure

```
src/styles/
  cascade.css    # Main cascade CSS file
  README.md      # This documentation
```

## CSS Architecture

### 1. CSS Custom Properties (Root Level)
- **Color System**: Dark theme with semantic color variables
- **Typography**: Fluid typography with clamp() for responsive sizing
- **Spacing System**: Consistent spacing scale
- **Component Variables**: Reusable values for shadows, transitions, etc.

### 2. Cascade Hierarchy
1. **Root Variables** (`:root`) - Highest specificity
2. **Base Styles** - Low specificity, global resets
3. **Layout Components** - Medium specificity
4. **UI Components** - Higher specificity
5. **Utility Classes** - Highest specificity

### 3. Modern CSS Features
- CSS Grid and Flexbox utilities
- CSS Custom Properties for theming
- Fluid typography with clamp()
- Modern animations and transitions
- Responsive design with mobile-first approach

## Usage Examples

### Colors
```css
.my-element {
  background-color: var(--color-secondary);
  color: var(--text-primary);
  border-color: var(--brand-blue);
}
```

### Typography
```css
.heading {
  font-size: var(--font-size-3xl);
  font-weight: var(--font-weight-bold);
  line-height: var(--line-height-tight);
}
```

### Spacing
```css
.container {
  padding: var(--space-8);
  margin-bottom: var(--space-6);
}
```

### Components
```html
<!-- Button -->
<button class="btn btn-primary btn-lg">Primary Button</button>

<!-- Card -->
<div class="card">
  <h3>Card Title</h3>
  <p>Card content</p>
</div>

<!-- Badge -->
<span class="badge badge-success">Success</span>
```

### Layout
```html
<!-- Flexbox -->
<div class="flex justify-between items-center gap-4">
  <div>Left content</div>
  <div>Right content</div>
</div>

<!-- Grid -->
<div class="grid grid-cols-3 gap-6">
  <div>Grid item 1</div>
  <div>Grid item 2</div>
  <div>Grid item 3</div>
</div>
```

### Animations
```html
<div class="animate-fade-in">Fade in animation</div>
<div class="animate-slide-up">Slide up animation</div>
<div class="animate-pulse">Pulse animation</div>
```

## Color System

### Primary Colors
- `--color-primary`: #0a0a0a (main background)
- `--color-secondary`: #111111 (cards, panels)
- `--color-tertiary`: #1a1a1a (hover states)
- `--color-quaternary`: #2a2a2a (borders)

### Brand Colors
- `--brand-blue`: #3b82f6
- `--brand-purple`: #8b5cf6
- `--brand-green`: #10b981
- `--brand-red`: #ef4444
- `--brand-orange`: #f59e0b

### Semantic Colors
- `--color-success`: Green for success states
- `--color-warning`: Orange for warnings
- `--color-error`: Red for errors
- `--color-info`: Blue for information

## Typography Scale

### Font Sizes (Fluid)
- `--font-size-xs`: 0.75rem - 1rem
- `--font-size-sm`: 0.875rem - 1.125rem
- `--font-size-base`: 1rem - 1.25rem
- `--font-size-lg`: 1.125rem - 1.375rem
- `--font-size-xl`: 1.25rem - 1.75rem
- `--font-size-2xl`: 1.5rem - 2.5rem
- `--font-size-3xl`: 2rem - 3rem
- `--font-size-4xl`: 2.5rem - 4rem

### Font Weights
- `--font-weight-light`: 300
- `--font-weight-normal`: 400
- `--font-weight-medium`: 500
- `--font-weight-semibold`: 600
- `--font-weight-bold`: 700

## Spacing System

Consistent spacing scale using CSS custom properties:
- `--space-1`: 0.25rem (4px)
- `--space-2`: 0.5rem (8px)
- `--space-3`: 0.75rem (12px)
- `--space-4`: 1rem (16px)
- `--space-6`: 1.5rem (24px)
- `--space-8`: 2rem (32px)
- `--space-12`: 3rem (48px)
- `--space-16`: 4rem (64px)

## Component Classes

### Buttons
- `.btn` - Base button styles
- `.btn-primary` - Primary button variant
- `.btn-secondary` - Secondary button variant
- `.btn-gradient` - Gradient button with hover effects
- Size modifiers: `.btn-sm`, `.btn-lg`, `.btn-xl`

### Cards
- `.card` - Base card with hover effects
- Automatic hover animations and shadows
- Gradient top border on hover

### Inputs
- `.input` - Styled input fields
- Focus states with blue outline
- Consistent spacing and borders

### Badges
- `.badge` - Base badge styles
- Color variants: `.badge-success`, `.badge-warning`, `.badge-error`, `.badge-info`

## Animation System

### Available Animations
- `animate-fade-in` - Fade in effect
- `animate-slide-up` - Slide up from bottom
- `animate-slide-down` - Slide down from top
- `animate-scale-in` - Scale in effect
- `animate-pulse` - Continuous pulsing
- `animate-spin` - Continuous rotation
- `animate-bounce` - Bounce animation

## Responsive Design

### Breakpoints
- Small: 640px and below
- Medium: 768px and below
- Large: 1024px and below

### Mobile-First Approach
All styles are mobile-first by default, with media queries adding complexity for larger screens.

## Utility Classes

### Layout Utilities
- Flexbox: `.flex`, `.flex-col`, `.items-center`, `.justify-between`
- Grid: `.grid`, `.grid-cols-1`, `.grid-cols-2`, `.grid-cols-3`, `.grid-cols-4`
- Spacing: `.gap-1`, `.gap-2`, `.gap-3`, `.gap-4`, `.gap-6`, `.gap-8`

### Text Utilities
- Alignment: `.text-center`, `.text-left`, `.text-right`
- Colors: `.text-primary`, `.text-secondary`, `.text-tertiary`
- Weights: `.font-light`, `.font-normal`, `.font-medium`, `.font-semibold`, `.font-bold`

### Display & Position
- Display: `.hidden`, `.block`, `.inline`, `.inline-block`
- Position: `.relative`, `.absolute`, `.fixed`, `.sticky`

### Visual Utilities
- Shadows: `.shadow-sm`, `.shadow`, `.shadow-md`, `.shadow-lg`, `.shadow-xl`, `.shadow-2xl`
- Border Radius: `.rounded-sm`, `.rounded`, `.rounded-lg`, `.rounded-xl`, `.rounded-2xl`, `.rounded-full`

## Best Practices

1. **Use CSS Custom Properties**: Always reference variables instead of hardcoding values
2. **Follow Cascade Order**: Structure styles from low to high specificity
3. **Mobile-First**: Start with mobile styles, enhance for larger screens
4. **Semantic HTML**: Use appropriate HTML elements before adding classes
5. **Consistent Spacing**: Use the spacing system for all margins and padding
6. **Performance**: Use transforms and opacity for animations instead of layout properties

## Integration

To use this cascade CSS file in your React application:

1. Import the CSS file in your main entry point:
   ```javascript
   import './styles/cascade.css';
   ```

2. Use the utility classes and component styles in your JSX:
   ```jsx
   <div className="container">
     <div className="grid grid-cols-3 gap-6">
       <div className="card">
         <h3 className="text-2xl font-bold mb-4">Card Title</h3>
         <button className="btn btn-primary">Action</button>
       </div>
     </div>
   </div>
   ```

3. Extend the CSS file with custom component styles as needed, following the same cascade hierarchy principles.
