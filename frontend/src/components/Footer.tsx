const Footer = () => {

  const footerList = [
    {
      name: "Home",
      url: "/",
    },
    {
      name: "Program",
      url: "/program",
    },
    {
      name: "Fun Facts",
      url: "/fun_facts",
    },
    {
      name: "Profile",
      url: "/profile"
    }
  ];

  return (
    <footer className="app-container h-auto bg-background border-t-2 border-muted-foreground">
      <div className="flex flex-col-reverse md:flex-row justify-between py-6">

        <div className="flex flex-col">
          <span className="text-2xl md:text-5xl text-foreground mb-6 md:mb-12 font-bold">Cinema Oracle</span>
          {
            footerList.map((item) => {
              return (
                <ul className="mb-6 md:mb-8" key={item.name}>
                  <li className="text-foreground font-semibold leading-1.5 text-md md:text-2xl"><a href={item.url} className="hover:bg-tertiary text-underline duration-200">{ item.name }</a></li>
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
