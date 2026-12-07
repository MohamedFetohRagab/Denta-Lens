const page = () => {
  return (
    <main className="min-h-screen flex justify-center items-center">
      <form
        action=""
        className="flex flex-col gap-3 bg-green rounded-md w-fit p-5"
      >
        <div className="flex flex-col">
          <label htmlFor="username">Username</label>
          <input
            type="text"
            name="username"
            required
            className="bg-cream p-1 pl-2 rounded-full"
          />
        </div>
        <div className="flex flex-col">
          <label htmlFor="password">Password</label>
          <input
            type="password"
            name="password"
            required
            className="bg-cream p-1 pl-2 rounded-full"
          />
        </div>
        <div className="flex p-1 gap-2">
          <div className="flex gap-1">
            <input type="radio" name="role" id="doctor" value="doctor" />
            <label htmlFor="doctor">Doctor</label>
          </div>
          <div className="flex gap-1">
            <input
              type="radio"
              name="role"
              id="receptionist"
              value="receptionist"
            />
            <label htmlFor="receptionist">Receptionist</label>
          </div>
          <div className="flex gap-1">
            <input type="radio" name="role" id="Patient" value="patient" />
            <label htmlFor="Patient">Patient</label>
          </div>
        </div>
        <button className="bg-ink-black p-1  text-cream rounded-full hover:bg-orange-700 duration-100 cursor-pointer">
          Login
        </button>
      </form>
    </main>
  );
};

export default page;
