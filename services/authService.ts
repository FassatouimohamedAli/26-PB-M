import axiosInstance from "./axiosInstance";

export const loginRequest = async (unix: string, pwd: string) => {
    const response = await axiosInstance.post("/auth/login", { unix, pwd });
    return response.data; // retourne { Role, token }
};

export const refreshTokenRequest = async (refreshToken: string) => {
    const response = await axiosInstance.post("/auth/refresh", {
        refreshToken: refreshToken,
    });
    return response.data;
};

export const changePasswordReq = async (newPwd: string) => {
    const reponse = await axiosInstance.patch("/emp/changePassword", { newPwd });
    return reponse.data; // retourne { success: boolean, message: string }
}

export const profile = async () => {
    const reponse = await axiosInstance.get("/emp/profile")
    return reponse.data
}




export const changePasswordEmp = async (oldPwd: string, newPwd: string) => {
    const reponse = await axiosInstance.patch("/emp/changePasswordemp", {
        oldPwd: oldPwd,
        newPwd: newPwd
    });

    return reponse.data;


}


export const changeUsernameEmp = async (lib: string): Promise<string> => {
    const response = await axiosInstance.patch("emp/changeUsername", { lib });
    return response.data;
};

export const changeEmailEmp = async (email: string): Promise<string> => {
    const response = await axiosInstance.patch("/emp/changeEmail", { email });
    return response.data;
};