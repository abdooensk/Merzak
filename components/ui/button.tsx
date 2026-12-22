import { Button as ButtonPrimitive } from '@base-ui/react/button'
import { cva, type VariantProps } from 'class-variance-authority'

import { cn } from '@/lib/utils'

const buttonVariants = cva(
  'group/button inline-flex shrink-0 items-center justify-center whitespace-nowrap font-sans font-medium transition-[background-color,color,border-color,opacity,transform] duration-200 ease-[cubic-bezier(0.16,1,0.3,1)] outline-none select-none cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--champagne-gold)] active:translate-y-px disabled:pointer-events-none disabled:opacity-45 [&_svg]:pointer-events-none [&_svg]:shrink-0 [&_svg:not([class*="size-"])]:size-4',
  {
    variants: {
      variant: {
        default:
          'rounded-[var(--radius-architectural)] border border-[var(--espresso)] bg-[var(--espresso)] text-[var(--porcelain)] hover:border-[var(--cognac-leather)] hover:bg-[var(--cognac-leather)]',
        secondary:
          'rounded-[var(--radius-architectural)] border border-[var(--soft-sand)] bg-[var(--soft-sand)] text-[var(--espresso)] hover:border-[var(--champagne-gold)] hover:bg-[#cbb8a0]',
        outline:
          'rounded-[var(--radius-architectural)] border border-[var(--espresso)]/30 bg-transparent text-[var(--espresso)] hover:border-[var(--espresso)] hover:bg-[var(--porcelain)]',
        champagne:
          'rounded-[var(--radius-architectural)] border border-[var(--champagne-gold)] bg-[var(--champagne-gold)] text-[var(--porcelain)] hover:border-[var(--honey-oak)] hover:bg-[var(--honey-oak)]',
        botanical:
          'rounded-[var(--radius-architectural)] border border-[var(--botanical-green)] bg-[var(--botanical-green)] text-[var(--porcelain)] hover:border-[#2a3823] hover:bg-[#2a3823]',
        ghost:
          'rounded-[var(--radius-architectural)] border border-transparent bg-transparent text-[var(--espresso)] hover:bg-[var(--soft-sand)]/45',
        destructive:
          'rounded-[var(--radius-architectural)] border border-[var(--cognac-leather)]/40 bg-[var(--cognac-leather)]/10 text-[var(--cognac-leather)] hover:bg-[var(--cognac-leather)]/18',
        link:
          'rounded-none border-0 border-b border-[var(--champagne-gold)] bg-transparent px-0 text-[var(--espresso)] hover:border-[var(--espresso)] hover:text-[var(--cognac-leather)]',
        onDark:
          'rounded-[var(--radius-architectural)] border border-[var(--porcelain)]/35 bg-transparent text-[var(--porcelain)] hover:border-[var(--ambient-light)] hover:bg-[var(--porcelain)] hover:text-[var(--espresso)]',
        onDarkSolid:
          'rounded-[var(--radius-architectural)] border border-[var(--ambient-light)] bg-[var(--ambient-light)] text-[var(--espresso)] hover:border-[var(--porcelain)] hover:bg-[var(--porcelain)]',
        linkOnDark:
          'rounded-none border-0 border-b border-[var(--champagne-gold)] bg-transparent px-0 text-[var(--porcelain)] hover:border-[var(--ambient-light)] hover:text-[var(--ambient-light)]',
      },
      size: {
        default: 'min-h-[44px] gap-2.5 px-6 py-2.5 text-[13px] tracking-[0.02em] rtl:tracking-normal',
        xs: 'min-h-[34px] gap-1.5 px-3.5 py-1.5 text-[11px] tracking-[0.03em] rtl:tracking-normal',
        sm: 'min-h-[40px] gap-2 px-5 py-2 text-[12px] tracking-[0.025em] rtl:tracking-normal',
        lg: 'min-h-[50px] gap-3 px-8 py-3 text-[13px] tracking-[0.03em] rtl:tracking-normal',
        link: 'min-h-[36px] gap-2 px-0 pb-1.5 pt-1 text-[13px] tracking-[0.015em] rtl:tracking-normal',
        icon: 'size-[44px] p-0',
        'icon-xs': 'size-[34px] p-0',
        'icon-sm': 'size-[40px] p-0',
        'icon-lg': 'size-[50px] p-0',
      },
    },
    defaultVariants: {
      variant: 'default',
      size: 'default',
    },
  },
)

function Button({
  className,
  variant = 'default',
  size = 'default',
  ...props
}: ButtonPrimitive.Props & VariantProps<typeof buttonVariants>) {
  return (
    <ButtonPrimitive
      data-slot="button"
      className={cn(buttonVariants({ variant, size, className }))}
      {...props}
    />
  )
}

export { Button, buttonVariants }
