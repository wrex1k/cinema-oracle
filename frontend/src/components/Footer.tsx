const Footer = () => {

  const footerList = [
    'About us',
    'Movies',
    'Vouchers'
  ]

  return (
    <footer className="app-container h-auto bg-background border-t-2 border-muted-foreground">
      <div className="flex flex-col-reverse md:flex-row justify-between p-6">

        <div className="flex flex-col">
          <span className="text-2xl md:text-5xl text-foreground mb-6 md:mb-12 font-bold">Cinema Oracle</span>
          {
            footerList.map((item) => {
              return (
                <ul className="mb-6 md:mb-8" key={item}>
                  <li className="text-foreground font-semibold leading-1.5 text-md md:text-2xl"><a href="" className="hover:bg-tertiary text-underline duration-200">{ item }</a></li>
                </ul>
              )
            })
          }
        </div>

        <div>
          <img src="/logo.svg" alt="Cinema Oracle" className="h-50 w-60" />
        </div>

      </div>
    </footer>
  )
}

export default Footer;
