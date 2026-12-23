import Notiflix from "notiflix";
import {
    SourcesPreset,
    OtherSettings,
    QIJIEYA_BUILD_FILENAME,
    QIJIEYA_SOURCE,
    UNMVersion,
    normalizeSourceOrder,
    normalizeOtherSettings,
    applyProxyConfig,
    checkAndExecuteUnblock,
    stopUNMProcesses
} from "../unblock";
import { LocalJSONConfig } from "../utils/config";
import { RoundedRectButton } from "./RoundRectBtn";
import { VersionSelector } from "./VersionSelector";
import { Input } from "./Input";
import { BadgeList } from "./Badge";

function OtherSetting({ config }: { config: LocalJSONConfig }) {
    const settings = normalizeOtherSettings(config.getConfig("other-settings", OtherSettings));
    const [badges, setBadges] = React.useState(settings);

    React.useEffect(() => {
        config.setConfig("other-settings", settings);
        config.write();
    }, []);

    const handleBadgeClick = (index) => {
        const newBadges = badges.map((item, i) => i === index ? { ...item, enable: !item.enable } : item);
        setBadges(newBadges);

        config.setConfig("other-settings", newBadges);
        config.write();
    };

    const handleBadgeSwap = (index1, index2) => {
        setBadges((prev) => {
            const newBadges = [...prev];
            [newBadges[index1], newBadges[index2]] = [
                newBadges[index2],
                newBadges[index1]
            ];

            config.setConfig("other-settings", newBadges);
            config.write();

            return newBadges;
        });
    };

    return <BadgeList
        badges={badges}
        onBadgeClick={handleBadgeClick}
        onBadgeSwap={handleBadgeSwap}
    />;
}

function SourceOrder({ config }: { config: LocalJSONConfig }) {
    const order = normalizeSourceOrder(config.getConfig("source-order", SourcesPreset));
    const [badges, setBadges] = React.useState(order);

    React.useEffect(() => {
        config.setConfig("source-order", order);
        config.write();
    }, []);

    const handleBadgeClick = (index) => {
        const newBadges = badges.map((item, i) => i === index ? { ...item, enable: !item.enable } : item);
        setBadges(newBadges);

        config.setConfig("source-order", newBadges);
        config.write();
    };

    const handleBadgeSwap = (index1, index2) => {
        setBadges((prev) => {
            const newBadges = [...prev];
            [newBadges[index1], newBadges[index2]] = [
                newBadges[index2],
                newBadges[index1]
            ];

            config.setConfig("source-order", newBadges);
            config.write();

            return newBadges;
        });
    };

    return <BadgeList
        badges={badges}
        onBadgeClick={handleBadgeClick}
        onBadgeSwap={handleBadgeSwap}
        swapable={true}
    />;
}

export function Config({ config, stylesheet }: { config: LocalJSONConfig, stylesheet: string }) {
    const [configRefresher, setRefresher] = React.useState(0);
    const [installedVersions, setInstalledVersions] = React.useState<string[]>([]);
    const [onlineVersions, setOnlineVersions] = React.useState<UNMVersion[]>([]);
    const localBuildInputRef = React.useRef<HTMLInputElement>(null);

    React.useEffect(() => {
        (async () => {
            try {
                const files = await betterncm.fs.readDir("./RevivedUnblockInstaller/");
                const versions = files.map(v => v.split(/\/|\\/g).pop()).filter((file) => {
                    return file.startsWith("UnblockNeteaseMusic-") && file.toLowerCase().endsWith(".exe");
                }).map((file) => {
                    return file.replace("UnblockNeteaseMusic-", "").replace(/\.exe$/i, "");
                });
                setInstalledVersions(versions);
            } catch (e) {
                console.warn("Failed to read installed UNM versions", e);
                setInstalledVersions([]);
            }

            try {
                const latestVersion = await fetch("https://api.github.com/repos/UnblockNeteaseMusic/server/releases/latest")
                    .then(v => v.json());

                const asset = latestVersion.assets.find(asset => asset.name.toLowerCase() === "unblockneteasemusic-win-x64.exe")
                    || latestVersion.assets.find(asset => asset.name.toLowerCase().includes("win-x64"));

                if (!asset) return;

                const installed = await betterncm.fs.readDir("./RevivedUnblockInstaller/");
                const installedTags = installed.map(v => v.split(/\/|\\/g).pop()).map((file) => {
                    return file.replace("UnblockNeteaseMusic-", "").replace(/\.exe$/i, "");
                });

                setOnlineVersions([{
                    tag: latestVersion.tag_name,
                    installed: installedTags.includes(latestVersion.tag_name),
                    filename: `UnblockNeteaseMusic-${latestVersion.tag_name}.exe`,
                    onlineFileName: asset.name,
                    releaseDate: asset.created_at,
                    download_url: asset.browser_download_url
                }, {
                    tag: latestVersion.tag_name + "-ghproxy",
                    installed: installedTags.includes(latestVersion.tag_name + "-ghproxy"),
                    filename: `UnblockNeteaseMusic-${latestVersion.tag_name}-ghproxy.exe`,
                    onlineFileName: asset.name,
                    releaseDate: asset.created_at,
                    download_url: "https://mirror.ghproxy.com/" + asset.browser_download_url
                }]);
            } catch (e) {
                console.warn("Failed to load UNM releases", e);
            }
        })();
    }, []);

    React.useEffect(() => {
        const handleChange = () => {
            setRefresher(prev => prev + 1);
        };
        config.addEventListener('change', handleChange);
        return () => config.removeEventListener('change', handleChange);
    }, [config]);

    const switchWindowShow = async () => {
        const visible = config.getConfig("visible", false);
        config.setConfig("visible", !visible);
        await config.write();
        await stopUNMProcesses();
        await checkAndExecuteUnblock(config);
    };

    const onApplyVersion = async () => {
        const selectedVersion = config.getConfig("selectedVersion", null);
        if (!selectedVersion) {
            Notiflix.Notify.info("请先选中一个版本");
            return;
        }
        await stopUNMProcesses();

        await checkAndExecuteUnblock(config);
    };

    const importLocalBuild = async (event) => {
        const input = event.currentTarget;
        const file = input.files && input.files[0];
        input.value = "";
        if (!file) return;

        if (!file.name.toLowerCase().endsWith(".exe")) {
            Notiflix.Notify.failure("请选择 UnblockNeteaseMusic 的 Windows x64 可执行文件（.exe）");
            return;
        }

        if (file.size < 1024 * 1024) {
            Notiflix.Notify.failure("所选文件过小，不是有效的 UnblockNeteaseMusic 独立构建");
            return;
        }

        try {
            const header = await file.slice(0, 2).text();
            if (header !== "MZ") {
                Notiflix.Notify.failure("所选文件不是有效的 Windows PE 可执行文件");
                return;
            }

            Notiflix.Loading.circle("正在导入本地 qijieya 构建...");
            await stopUNMProcesses();

            const written = await betterncm.fs.writeFile(`./RevivedUnblockInstaller/${QIJIEYA_BUILD_FILENAME}`, file);
            if (!written) throw new Error("写入文件失败");

            config.setConfig("selectedVersion", {
                tag: QIJIEYA_SOURCE,
                installed: true,
                filename: QIJIEYA_BUILD_FILENAME,
                releaseDate: "本地构建",
                custom: true
            });
            await config.write();

            setInstalledVersions((prev) => prev.includes(QIJIEYA_SOURCE) ? prev : [...prev, QIJIEYA_SOURCE]);
            setRefresher((prev) => prev + 1);
            Notiflix.Loading.remove();
            Notiflix.Notify.success("本地构建已导入，请点击“应用”启动");
        } catch (e) {
            Notiflix.Loading.remove();
            console.error("Failed to import local UNM build", e);
            Notiflix.Notify.failure("导入本地构建失败，请查看 BetterNCM 日志");
        }
    };

    const versions = React.useMemo<UNMVersion[]>(() => {
        const installed = installedVersions.map((v): UNMVersion => ({
            tag: v,
            installed: true,
            filename: `UnblockNeteaseMusic-${v}.exe`,
            releaseDate: v.toLowerCase().includes(QIJIEYA_SOURCE) ? "本地构建" : "未知",
            custom: v.toLowerCase().includes(QIJIEYA_SOURCE)
        }));

        return onlineVersions.concat(
            installed.filter(version => !onlineVersions.some(online => online.tag === version.tag))
        );
    }, [onlineVersions, installedVersions]);

    const selectedVersionIndex = React.useMemo(() => versions.findIndex(v => v.tag === config.getConfig("selectedVersion", null)?.tag), [
        versions, configRefresher
    ]);

    const sourceOrder = normalizeSourceOrder(config.getConfig("source-order", SourcesPreset));

    const onPluginStatusChange = async (enabled: boolean) => {
        config.setConfig("enabled", enabled);
        await config.write();
        if (enabled) {
            await checkAndExecuteUnblock(config);
        } else {
            await stopUNMProcesses();
            await applyProxyConfig({ Type: "none" });
        }
    };

    return (
        <div className="unm">
            <div className="title">
                UnblockCloudMusic
                <div className="revived">Revived</div>
            </div>

            <RoundedRectButton defaultValue={config.getConfig("enabled", false)} onChange={onPluginStatusChange}>
                <div className="optionBlock versionSel">
                    <div className="optionTitle">下载</div>
                    <div className="optionSubtitle">版本选择</div>
                    <VersionSelector
                        UNMVersions={versions}
                        selectedVersionIndex={selectedVersionIndex}
                        config={config}
                    />
                    <button className="btn" onClick={() => onApplyVersion()}>应用</button>
                    <div style={{ marginTop: "12px" }}>
                        <button className="btn" onClick={() => localBuildInputRef.current?.click()}>导入本地 qijieya 构建</button>
                        <input
                            ref={localBuildInputRef}
                            type="file"
                            accept=".exe"
                            style={{ display: "none" }}
                            onChange={importLocalBuild}
                        />
                    </div>
                    <div className="note">
                        选择刚构建的 unblockneteasemusic-win-x64.exe，导入后会自动选中 qijieya 版本。该版本不会被上传到其他地方。
                    </div>
                </div>

                <div className="optionBlock">
                    <div className="optionTitle">运行</div>
                    <div className="optionSubtitle">配置</div>
                    <Input label="上游代理" placeholder="无（如：http://127.0.0.1:7890/）" onChange={e => {
                        config.setConfig("upstream-proxy", e.target.value);
                        config.write();
                    }} defaultValue={config.getConfig("upstream-proxy", "")} />

                    <span className="label">音源设置</span>
                    <div style={{ padding: "15px" }}>
                        <SourceOrder config={config} />
                        {
                            sourceOrder.find(v => v.code === "qq" && v.enable) && (
                                <Input label="QQ音乐 Cookies" placeholder="QQ 音源的 uin 和 qm_keyst Cookie。必须使用 QQ 登录。" onChange={e => {
                                    config.setConfig("qq-cookie", e.target.value);
                                    config.write();
                                }} defaultValue={config.getConfig("qq-cookie", "")} />
                            )
                        }
                        {
                            sourceOrder.find(v => v.code === "joox" && v.enable) && (
                                <Input label="JOOX Cookies" placeholder="JOOX 音源的 wmid 和 session_key Cookie。" onChange={e => {
                                    config.setConfig("joox-cookie", e.target.value);
                                    config.write();
                                }} defaultValue={config.getConfig("joox-cookie", "")} />
                            )
                        }
                        {
                            sourceOrder.find(v => v.code === "migu" && v.enable) && (
                                <Input label="咪咕音乐 Cookies" placeholder="咪咕音源的 aversionid Cookie。" onChange={e => {
                                    config.setConfig("migu-cookie", e.target.value);
                                    config.write();
                                }} defaultValue={config.getConfig("migu-cookie", "")} />
                            )
                        }
                        {
                            sourceOrder.find(v => v.code === "youtube" && v.enable) && (
                                <Input label="Youtube Key" placeholder="Youtube 音源的 Data API v3 Key。" onChange={e => {
                                    config.setConfig("youtube-key", e.target.value);
                                    config.write();
                                }} defaultValue={config.getConfig("youtube-key", "")} />
                            )
                        }
                        <div className="note">
                            qijieya 音源仅在选择本地 qijieya 构建时传给 UnblockNeteaseMusic；选择官方版本时会自动忽略。
                        </div>
                    </div>
                    <span className="label">其他设置</span>
                    <div style={{ padding: "15px" }}>
                        <OtherSetting config={config} />
                    </div>
                    <div className="note">注：你需要重启进程后配置才能生效</div>
                    <div className="optionSubtitle">当前端口</div>
                    <div style={{ padding: "10px", fontSize: "20px" }}>{config.getConfig("port", Math.round(Math.random() * 10000 + 10000))}</div>
                    <div className="optionSubtitle">操作</div>
                    <button style={{ margin: "10px 5px" }} className="btn" onClick={() => switchWindowShow()}>切换窗口显隐</button>
                    <button style={{ margin: "10px 5px" }} className="btn" onClick={async () => {
                        await stopUNMProcesses();
                        await checkAndExecuteUnblock(config);
                    }}>重新启动进程</button>
                </div>

                <div className="optionBlock">
                    <div className="optionTitle">其他</div>
                    <div className="optionSubtitle">关于</div>
                    <div style={{ padding: "10px", fontSize: "17px" }}>
                        本插件资源仅供学习交流，严禁用于商业用途。<br />
                        歌曲版权归原作者所有，如有侵权请联系删除。<br />
                        本插件仅为安装器，不提供任何音乐资源。<br />
                        不建议进行大型宣发，传播。
                    </div>
                    <div className="optionSubtitle">点点 Star ⭐</div>
                    <button style={{ margin: "10px 5px" }} className="btn" onClick={() => betterncm.ncm.openUrl('https://github.com/UnblockNeteaseMusic/server')}>解灰源项目</button>
                    <button style={{ margin: "10px 5px" }} className="btn" onClick={() => betterncm.ncm.openUrl('https://github.com/ReviveUnblockNCMInstaller/RevivedUnblockInstaller')}>一键安装器（本项目）</button>
                </div>
            </RoundedRectButton>
            <style>
                {stylesheet}
            </style>
        </div>
    );
}

export function NotSupported() {
    return (
        <div>
            <h1>UnblockInstaller 仅支持 x64 系统</h1>
        </div>
    );
}
