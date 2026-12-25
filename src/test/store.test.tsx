import { render, screen, waitFor, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router'
import { afterEach, beforeAll, beforeEach, describe, expect, it, vi } from 'vitest'
import { App } from '../App'
import { PRODUCTS } from '../data/products'
import { EXAMPLE_PC } from '../lib/answers'
import { bag, wishlist } from '../lib/bag'
import { MODE_KEY } from '../lib/mode'
import { bringIntoView } from '../lib/motion'
import { myPc } from '../lib/pc'
import { PAGES } from '../pages'

const open = (path: string) => render(<MemoryRouter initialEntries={[path]}><App /></MemoryRouter>)

beforeAll(() => Promise.all(Object.values(PAGES).map(({ ready }) => ready())))
beforeEach(() => {
  bag.set([])
  wishlist.set([])
  myPc.set(null)
  localStorage.clear()
  document.documentElement.dataset.mode = 'night'
})

describe('the board on the first page', () => {
  it('explains the slot that is touched and leads to its parts', async () => {
    const user = userEvent.setup()
    open('/')
    expect(screen.getByRole('heading', { name: /Remember/ })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'See: Graphics card' }))
    expect(screen.getByRole('heading', { name: /See/ })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'See all 3' })).toHaveAttribute('href', '/shop?for=see')
  })

  it('becomes the board of the visitor', () => {
    myPc.set(EXAMPLE_PC)
    open('/')
    expect(screen.getByText('This is your board now. Free slots are lit.')).toBeInTheDocument()
    expect(screen.getByRole('link', { name: /See \d+ that fit/ })).toHaveAttribute('href', '/shop?for=remember&fits=1')
  })
})

describe('My PC', () => {
  it('knows a desktop after four answers', async () => {
    const user = userEvent.setup()
    open('/my-pc')
    await user.click(screen.getByRole('radio', { name: /Desktop/ }))
    await user.click(screen.getByRole('radio', { name: /AM4/ }))
    // AM4 always means DDR4, so nobody has to answer that.
    expect(screen.queryByRole('radio', { name: /DDR5/ })).toBeNull()
    await user.click(within(screen.getByRole('group', { name: /Slot 1/ })).getByRole('radio', { name: '8' }))
    await user.click(screen.getByRole('button', { name: 'This is right' }))
    expect(myPc.get()).toMatchObject({ shape: 'desktop', socket: 'AM4', memory: 'DDR4', slots: [8, 0] })
    expect(screen.getByRole('link', { name: 'My PC: AM4, DDR4, 1 slot free. Change it.' })).toBeInTheDocument()
    expect(localStorage.getItem('mogoj.pc')).toContain('AM4')
  })

  it('asks for the RAM when the socket does not tell it', async () => {
    const user = userEvent.setup()
    open('/my-pc')
    await user.click(screen.getByRole('radio', { name: /Desktop/ }))
    await user.click(screen.getByRole('radio', { name: /LGA1700/ }))
    await user.click(screen.getByRole('radio', { name: /DDR5/ }))
    await user.click(screen.getByRole('radio', { name: '4 slots' }))
    await user.click(within(screen.getByRole('group', { name: /Slot 2/ })).getByRole('radio', { name: '16' }))
    await user.click(screen.getByRole('button', { name: 'This is right' }))
    expect(myPc.get()).toMatchObject({ socket: 'LGA1700', memory: 'DDR5', slots: [0, 16, 0, 0] })
  })

  it('takes a laptop with soldered RAM', async () => {
    const user = userEvent.setup()
    open('/my-pc?is=laptop')
    await user.click(screen.getByRole('radio', { name: /soldered/ }))
    expect(myPc.get()).toMatchObject({ shape: 'laptop', slots: [] })
    expect(screen.getByRole('link', { name: 'My PC: Laptop, RAM soldered. Change it.' })).toBeInTheDocument()
  })

  it('can be answered with the keyboard alone', async () => {
    const user = userEvent.setup()
    open('/my-pc?is=desktop')
    screen.getByRole('radio', { name: /AM4/ }).focus()
    // The arrows walk past an answer without choosing it.
    await user.keyboard('{ArrowDown}{ArrowDown}{ArrowDown}')
    expect(screen.getByRole('radio', { name: /LGA1700/ })).toHaveFocus()
    expect(screen.getByRole('radio', { name: /LGA1700/ })).not.toBeChecked()
    await user.keyboard(' ')
    // The answered question is gone. The next one has the focus.
    await waitFor(() => expect(screen.getByRole('radio', { name: /DDR4/ })).toHaveFocus())
    await user.keyboard('{ArrowDown}{Enter}')
    await waitFor(() => expect(screen.getByRole('radio', { name: '2 slots' })).toHaveFocus())
  })

  it('forgets the PC again', async () => {
    const user = userEvent.setup()
    myPc.set(EXAMPLE_PC)
    open('/my-pc')
    await user.click(screen.getByRole('button', { name: 'Forget this PC' }))
    expect(myPc.get()).toBeNull()
    expect(screen.getByRole('heading', { name: 'What is in your PC?' })).toBeInTheDocument()
  })
})

describe('shop', () => {
  it('says why something does not fit, and hides it on request', async () => {
    const user = userEvent.setup()
    myPc.set(EXAMPLE_PC)
    open('/shop?for=remember')
    expect(screen.getAllByText(/This is DDR5. Your board takes DDR4. The notch sits in another place/).length).toBeGreaterThan(0)
    await user.click(screen.getByRole('checkbox', { name: /Only what fits/ }))
    expect(screen.queryByText(/This is DDR5/)).toBeNull()
    expect(screen.getByText(/more do not fit your PC/)).toBeInTheDocument()
  })

  it('searches, explains ROM, and helps when nothing is found', async () => {
    const user = userEvent.setup()
    open('/shop')
    const box = screen.getByRole('searchbox')
    await user.type(box, 'rom')
    expect(screen.getByRole('heading', { name: 'You mean storage, and that is fine' })).toBeInTheDocument()
    await user.clear(box)
    await user.type(box, 'zebra')
    expect(screen.getByRole('heading', { name: 'Nothing here for “zebra”' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Show all parts' }))
    expect(screen.getByText(`${PRODUCTS.length} parts`)).toBeInTheDocument()
  })

  it('does not sell what is sold out', () => {
    open('/products/fan-140')
    expect(screen.queryByRole('button', { name: 'Add to bag' })).toBeNull()
    expect(screen.getByText('Save it with the heart, and look again later.')).toBeInTheDocument()
  })

  it('adds a part, counts it and saves it', async () => {
    const user = userEvent.setup()
    open('/products/memory-8-gb-ddr4-3200')
    await user.click(screen.getByRole('button', { name: 'One more' }))
    await user.click(screen.getByRole('button', { name: 'Add to bag' }))
    expect(bag.get()).toEqual([{ slug: 'memory-8-gb-ddr4-3200', quantity: 2 }])
    expect(screen.getByRole('link', { name: 'Bag, 2 things' })).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'Save to wishlist' }))
    expect(wishlist.get()).toEqual(['memory-8-gb-ddr4-3200'])
  })
})

describe('tools', () => {
  it('gives two steps and the honest answer', async () => {
    const user = userEvent.setup()
    myPc.set(EXAMPLE_PC)
    open('/upgrade')
    await user.click(screen.getByRole('radio', { name: 'It starts slowly' }))
    expect(screen.getByRole('heading', { name: 'Put the system on an SSD' })).toBeInTheDocument()
    expect(screen.getByRole('heading', { name: 'Shorten the list of things that start along' })).toBeInTheDocument()
    expect(screen.getByText(/Keep the hard disk/)).toBeInTheDocument()
  })

  it('builds a PC from a start point and puts it into the bag', async () => {
    const user = userEvent.setup()
    open('/build')
    expect(screen.getByRole('button', { name: 'All into the bag' })).toBeDisabled()
    await user.click(screen.getByRole('button', { name: 'Study and office' }))
    expect(screen.getByText('Complete. Everything fits.')).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: 'All into the bag' }))
    expect(bag.get()).toHaveLength(7)
    expect(screen.getByRole('link', { name: 'Open the bag' })).toBeInTheDocument()
    // The cooler of this build has no paste on it. The shop says so, and does not add anything by itself.
    await user.click(screen.getByRole('button', { name: /Add a tube/ }))
    expect(bag.get().at(-1)).toEqual({ slug: 'paste', quantity: 1 })
    expect(screen.queryByText(/comes without paste/)).toBeNull()
  })

  it('shows the build from a link: a finished one as a list, an unfinished one with the next choice open', () => {
    const link = open('/build?parts=c3-b3-r6-d5-g2-k2-p1-h2')
    expect(screen.getByText('Complete. Everything fits.')).toBeInTheDocument()
    expect(screen.queryByRole('button', { expanded: true })).toBeNull()
    link.unmount()
    open('/build?parts=c3-b3')
    expect(screen.getByRole('button', { expanded: true })).toHaveAccessibleName(/Remember/i)
  })

  it('offers only what fits the parts that are already chosen', async () => {
    const user = userEvent.setup()
    open('/build')
    await user.click(screen.getByRole('radio', { name: /Think 6, AM5/ }))
    const boards = screen.getByRole('group', { name: 'Mainboard' })
    expect(within(boards).getAllByRole('radio').map((radio) => radio.closest('label')!.textContent)).toEqual(expect.arrayContaining([expect.stringContaining('AM5')]))
    expect(within(boards).queryByRole('radio', { name: /AM4/ })).toBeNull()
  })

  it('goes on to the next choice with the keyboard', async () => {
    const user = userEvent.setup()
    open('/build')
    const processors = within(screen.getByRole('group', { name: 'Processor' })).getAllByRole('radio')
    processors[0]!.focus()
    await user.keyboard('{ArrowDown}{ArrowDown}')
    expect(processors[2]).toHaveFocus()
    expect(screen.getByRole('button', { name: /^Think/ })).toHaveTextContent('choose')
    await user.keyboard(' ')
    expect(screen.getByRole('button', { name: /^Think/ })).not.toHaveTextContent('choose')
    await waitFor(() => expect(screen.getByRole('button', { name: /Mainboard/ })).toHaveFocus())
  })

  it('finds a word by the letters on the part', async () => {
    const user = userEvent.setup()
    open('/words')
    await user.type(screen.getByRole('searchbox'), 'CL16')
    expect(screen.getAllByRole('term')[0]).toHaveTextContent('CL')
  })
})

describe('checkout', () => {
  it('shows the template message instead of placing an order, and keeps nothing', async () => {
    const user = userEvent.setup()
    const request = vi.spyOn(globalThis, 'fetch')
    bag.set([{ slug: 'ssd-500-gb', quantity: 1 }])
    open('/checkout')
    await user.click(screen.getByRole('button', { name: /Place the order/ }))
    expect(screen.getByLabelText('Name')).toHaveFocus()
    expect(screen.getByText('Enter 11 digits that start with 01.')).toBeInTheDocument()
    await user.type(screen.getByLabelText('Name'), 'Test Person')
    await user.type(screen.getByLabelText('Mobile number'), '01712345678')
    await user.type(screen.getByLabelText('House, road, area'), 'House 1, Road 2')
    await user.type(screen.getByLabelText('City or district'), 'Khulna')
    await user.click(screen.getByRole('radio', { name: /Outside Dhaka/ }))
    await user.click(screen.getByRole('button', { name: 'Place the order, ৳7,750' }))
    expect(screen.getByRole('heading', { name: 'This is just a template. You can have one made for your company.' })).toBeInTheDocument()
    expect(screen.getByRole('link', { name: 'Talk to the maker' })).toHaveAttribute('href', 'https://shanjidul-rohan.netlify.app/#contact')
    expect(JSON.stringify({ ...localStorage, ...sessionStorage })).not.toMatch(/Test Person|01712345678|Khulna/)
    expect(request).not.toHaveBeenCalled()
    expect(bag.get()).toHaveLength(1)
  })
})

describe('empty pages', () => {
  it('turn an empty bag into a full one with one of the suggested parts', async () => {
    const user = userEvent.setup()
    myPc.set(EXAMPLE_PC)
    open('/bag')
    expect(screen.getByText('Empty, like RAM after switching off.')).toBeInTheDocument()
    const first = within(screen.getAllByRole('listitem')[0]!)
    expect(first.getByText('When it starts slowly')).toBeInTheDocument()
    await user.click(first.getByRole('button', { name: /^Add .* to bag$/ }))
    expect(bag.get()).toHaveLength(1)
    expect(screen.getByRole('link', { name: 'Go to checkout' })).toBeInTheDocument()
  })
  it('show the heart on an empty wishlist, because that is how it gets full', () => {
    open('/wishlist')
    expect(screen.getAllByRole('button', { name: 'Save to wishlist' })).toHaveLength(3)
  })
  it('have nothing to order on an empty checkout', () => {
    open('/checkout')
    expect(screen.queryByRole('button', { name: /Place the order/ })).toBeNull()
    expect(screen.getAllByRole('button', { name: /^Add .* to bag$/ })).toHaveLength(3)
  })
})

describe('the first moment', () => {
  it('repeats a tap that came before the script was awake', () => {
    // index.html keeps it like this.
    const tapped = document.createElement('button')
    const heard = vi.fn()
    tapped.addEventListener('click', heard)
    window.keepTap = () => {}
    window.earlyTap = tapped
    open('/')
    expect(heard).toHaveBeenCalledTimes(1)
    expect(window.keepTap).toBeUndefined()
  })
})

describe('movement', () => {
  const ways = () => {
    const box = document.createElement('div')
    box.scrollIntoView = vi.fn()
    bringIntoView(box, 'nearest')
    return vi.mocked(box.scrollIntoView).mock.calls
  }
  afterEach(() => vi.unstubAllGlobals())

  it('scrolls smoothly', () => {
    expect(ways()).toEqual([[{ block: 'nearest', behavior: 'smooth' }]])
  })
  it('jumps for people who want less motion', () => {
    vi.stubGlobal('matchMedia', () => ({ matches: true }))
    expect(ways()).toEqual([[{ block: 'nearest', behavior: 'auto' }]])
  })
})

describe('mode', () => {
  it('starts at night and remembers day mode', async () => {
    const user = userEvent.setup()
    open('/')
    expect(document.documentElement.dataset.mode).toBe('night')
    await user.click(screen.getByRole('button', { name: 'Switch to day mode' }))
    expect(document.documentElement.dataset.mode).toBe('day')
    expect(localStorage.getItem(MODE_KEY)).toBe('day')
    expect(await screen.findByRole('button', { name: 'Switch to night mode' })).toBeInTheDocument()
  })
})
