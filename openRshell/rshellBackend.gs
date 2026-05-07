main = function
    if active_user != "root" then
        shell = get_shell("root", "J71bVNGUahHfqtl")
        if typeof(shell) != "shell" then return print("server down for maintenance.")
        return shell.launch(program_path)
    end if
    interface = get_custom_object
    interface.ret = null
    shell = get_shell
    computer = shell.host_computer
    remoteFolder = computer.File("/")
    rootFolder = computer.File("/root")
    interfacesFolder = computer.File("/interfaces")
    if not rootFolder or not rootFolder.is_folder or not interfacesFolder or not interfacesFolder.is_folder then return print("server down for maintenance.")
    if not hasIndex(interface, "args") then return print("args not found.")
    if @interface.args isa funcRef or @interface.args isa map or (not interface.args isa list) then return print("invalid arguments.") //funcRef and map check are needed because sth can be a list and a map at the same time. aMap = new list
    for arg in interface.args
        if @arg isa funcRef then return print("invalid arguments.")
    end for
    if len(interface.args) <= 0 then return null

    secureServer = function(remoteFolder, rootFolder, exceptionFolder)
        remoteFolder.set_owner("root", true)
        remoteFolder.set_group("root", true)
        exceptionFolder.chmod("u-rwx", true)
        exceptionFolder.chmod("g-rwx", true)
        exceptionFolder.chmod("o-rw", true)
        exceptionFolder.chmod("o+x", true)
        if rnd < 0.1 then //1 out 10 times it chmod everything but the interfaces folder, 9 out 10 times it chmod only the /root folder
            for file in remoteFolder.get_folders + remoteFolder.get_files
                if file.path == exceptionFolder.path then continue
                file.chmod("u-rwx", true)
                file.chmod("g-rwx", true)
                file.chmod("o-rwx", true)
            end for
        else
            rootFolder.chmod("u-rwx", true)
            rootFolder.chmod("g-rwx", true)
            rootFolder.chmod("o-rwx", true)
        end if
    end function

    aptClient = include_lib("/root/librarys/aptclient.so")
    if not aptClient then return print("server down for maintenance.")
    if aptClient.search("metaxploit.so").indexOf("metaxploit.so") == null then return print("server down for maintenance.")
    checkUpgrade = aptClient.check_upgrade("/root/librarys/metaxploit.so")
    if typeof(checkUpgrade) == "string" then return print("server down for maintenance.")
    if checkUpgrade then aptClient.install("metaxploit.so", "/root/librarys")
    secureServer(remoteFolder, rootFolder, interfacesFolder)

    //while aptClient.search("metaxploit.so") == "metaxploit.so not found in any repository" //Has a extremely low chance of finding a player server with repo service at random, but is practically secure(until it isnt lol).
    //    rndIP = floor((rnd * 255) + 1) + "." + floor((rnd * 255) + 1) + "." + floor((rnd * 255) + 1) + "." + floor((rnd * 255) + 1)
    //    if not is_valid_ip(rndIP) then continue
    //    if is_lan_ip(rndIP) then continue
    //    rndRouter = get_router(rndIP)
    //    if not rndRouter then continue
    //    rndPorts = rndRouter.used_ports
    //    if not rndPorts then continue
    //    for rndPort in rndPorts
    //        if not rndRouter.port_info(rndPort).split(" ")[0] == "repository" then continue
    //        aptClient.add_repo(rndIP, rndPort.port_number)
    //        secureServer(remoteFolder, rootFolder, interfacesFolder)
    //        aptClient.update
    //        secureServer(remoteFolder, rootFolder, interfacesFolder)
    //        aptClient = include_lib("/lib/aptclient.so")
    //    end for
    //end while

    metaxploit = include_lib("/root/librarys/metaxploit.so")
    if not metaxploit then return print("server down for maintenance.")

    methods = {}
    methods.testConnection = function(args)
        return true
    end function
    methods.getRshells = function(args) //return a list of rshell for that ip.
        publicIp = @args[0] + ""
        rshells = metaxploit.rshell_server
        if typeof(rshells) != "list" then return print("server down for maintenance.")
        ret = []
        for rshell in rshells
            if rshell.host_computer.public_ip == publicIp then ret.push(rshell)
        end for
        if not ret then wait(0.1)
        return ret
    end function
    
    method = @interface.args[0] + ""
    if not methods.hasIndex(method) then return print("method not found.")
    execute = @methods[method]
    interface.ret = execute(@interface.args[1:])
    return null
end function
main