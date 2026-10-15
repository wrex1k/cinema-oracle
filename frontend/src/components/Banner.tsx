type Props = {
  bannerImageName: string;
};

const Banner = ({ bannerImageName }: Props) => {
  return (
    <img src={`/${bannerImageName}.jpg`} alt="Cinema banner" className="w-full rounded-2xl" />
  );
};

export default Banner;
